// Less common DNS records. Resolvers return some as text and some as raw bytes ("\# length hex").
import { UserError, result, rows, table, type Result } from "../result";
import { cleanDomain, DOH } from "./net";
import type { Handlers } from "./types";

const CODE = { SOA: 6, LOC: 29, CERT: 37, DS: 43, IPSECKEY: 45, RRSIG: 46, NSEC: 47, DNSKEY: 48, NSEC3PARAM: 51 };

/** Record data of one type. askFor differs from the wanted type for signatures, which can't be queried directly. */
async function fetchRecords(name: string, want: keyof typeof CODE, askFor: string = want): Promise<string[]> {
  for (const [, endpoint] of DOH.slice(0, 2)) {
    try {
      const res = await fetch(`${endpoint}?name=${encodeURIComponent(name)}&type=${askFor}&do=true`, { headers: { accept: "application/dns-json" }, signal: AbortSignal.timeout(6000) });
      const j = (await res.json()) as { Status: number; Answer?: { type: number; data: string }[] };
      if (j.Status === 3) throw new UserError(`${name} could not be found. Check the spelling.`);
      if (j.Status === 0) return (j.Answer || []).filter((a) => a.type === CODE[want]).map((a) => a.data);
    } catch (e) { if (e instanceof UserError) throw e; }
  }
  throw new UserError(`The DNS lookup for ${name} failed. Try again.`);
}

const wire = (data: string) => (data.startsWith("\\#") ? Buffer.from(data.split(/\s+/).slice(2).join(""), "hex") : null);
const none = (name: string, type: string, extra = ""): Result => result("info", `${name} has no ${type} record.${extra && ` ${extra}`}`);
const found = (name: string, type: string, n: number) => `Found ${n} ${type} record${n > 1 ? "s" : ""} for ${name}.`;
const when = (epoch: string) => new Date(Number(epoch) * 1000).toISOString().slice(0, 10);
const ALGORITHM: Record<string, string> = { "5": "RSA/SHA-1 (old)", "7": "RSA/SHA-1 NSEC3 (old)", "8": "RSA/SHA-256", "10": "RSA/SHA-512", "13": "ECDSA P-256", "14": "ECDSA P-384", "15": "Ed25519", "16": "Ed448" };
const algorithm = (a: string) => ALGORITHM[a] || `Number ${a}`;

function location(data: string) {
  const b = wire(data);
  if (!b || b.length < 16) return [["Location", data]];
  const metres = (v: number) => `${((v >> 4) * 10 ** (v & 15)) / 100} m`;
  const degrees = (at: number) => ((b.readUInt32BE(at) - 2 ** 31) / 3_600_000).toFixed(5);
  return [["Latitude", degrees(4)], ["Longitude", degrees(8)], ["Altitude", `${(b.readUInt32BE(12) - 10_000_000) / 100} m`], ["Size", metres(b[1])], ["Horizontal precision", metres(b[2])], ["Vertical precision", metres(b[3])]];
}

const CERT_TYPES: Record<number, string> = { 1: "X.509 certificate", 2: "SPKI certificate", 3: "OpenPGP key", 4: "Link to X.509", 5: "Link to SPKI", 6: "Link to OpenPGP", 7: "Attribute certificate", 8: "Link to attribute certificate" };
function certificate(data: string) {
  const b = wire(data);
  if (b && b.length > 5) return [CERT_TYPES[b.readUInt16BE(0)] || `Type ${b.readUInt16BE(0)}`, b.readUInt16BE(2), b[4], b.subarray(5).toString("base64")];
  const [type, tag, alg, ...rest] = data.split(/\s+/);
  return [type, tag, alg, rest.join("")];
}

function ipsecKey(data: string) {
  const b = wire(data);
  if (!b || b.length < 3) { const [precedence, , alg, gateway, ...key] = data.split(/\s+/); return [precedence, gateway, alg, key.join("")]; }
  let at = 3, gateway = "None";
  if (b[1] === 1) { gateway = [...b.subarray(at, at + 4)].join("."); at += 4; }
  else if (b[1] === 2) { gateway = b.subarray(at, at + 16).toString("hex").match(/.{4}/g)!.join(":"); at += 16; }
  else if (b[1] === 3) {
    const labels: string[] = [];
    while (at < b.length && b[at]) { labels.push(b.subarray(at + 1, at + 1 + b[at]).toString("ascii")); at += b[at] + 1; }
    at++; gateway = labels.join(".");
  }
  return [b[0], gateway, b[2], b.subarray(at).toString("base64")];
}

export const recordTools: Handlers = {
  "loc-lookup": async ({ domain }) => {
    const n = cleanDomain(domain);
    const [first] = await fetchRecords(n, "LOC");
    if (!first) return none(n, "LOC", "Most domains don't publish one.");
    return result("good", `${n} publishes a location.`, rows(location(first) as [string, string][]));
  },
  "cert-lookup": async ({ domain }) => {
    const n = cleanDomain(domain);
    const list = await fetchRecords(n, "CERT");
    if (!list.length) return none(n, "CERT", "This is not the website's SSL certificate; use the SSL Certificate Checker for that.");
    return result("good", found(n, "CERT", list.length), table(["Kind", "Key tag", "Algorithm", "Data"], list.map((d) => certificate(d))));
  },
  "ipseckey-lookup": async ({ domain }) => {
    const n = cleanDomain(domain);
    const list = await fetchRecords(n, "IPSECKEY");
    if (!list.length) return none(n, "IPSECKEY", "Few domains use it.");
    return result("good", found(n, "IPSECKEY", list.length), table(["Precedence", "Gateway", "Key type", "Public key"], list.map(ipsecKey)));
  },
  "dnskey-lookup": async ({ domain }) => {
    const n = cleanDomain(domain);
    const list = await fetchRecords(n, "DNSKEY");
    if (!list.length) return none(n, "DNSKEY", "The domain is not signed with DNSSEC.");
    return result("good", found(n, "DNSKEY", list.length), table(["Role", "Algorithm", "Public key"], list.map((d) => {
      const [flags, , alg, ...key] = d.split(/\s+/);
      return [flags === "257" ? "Key-signing key" : flags === "256" ? "Zone-signing key" : `Flags ${flags}`, algorithm(alg), key.join("")];
    })));
  },
  "ds-lookup": async ({ domain }) => {
    const n = cleanDomain(domain);
    const list = await fetchRecords(n, "DS");
    if (!list.length) return none(n, "DS", "The chain of trust from the parent zone isn't set up.");
    return result("good", found(n, "DS", list.length), table(["Key tag", "Algorithm", "Digest type", "Digest"], list.map((d) => {
      const [tag, alg, type, ...digest] = d.split(/\s+/);
      return [tag, algorithm(alg), type === "2" ? "SHA-256" : type === "4" ? "SHA-384" : type === "1" ? "SHA-1 (old)" : type, digest.join("").toLowerCase()];
    })));
  },
  "rrsig-lookup": async ({ domain }) => {
    const n = cleanDomain(domain);
    const list = (await Promise.all(["SOA", "A", "DNSKEY"].map((t) => fetchRecords(n, "RRSIG", t).catch(() => [] as string[])))).flat();
    if (!list.length) return none(n, "RRSIG", "The domain is not signed with DNSSEC.");
    // type algorithm labels ttl expires starts keytag signer signature
    const out = list.map((d) => d.split(/\s+/)).map(([covers, alg, , , expires, starts, tag, signer]) => ({ covers: covers.toUpperCase(), alg, expires, starts, tag, signer: signer?.replace(/\.$/, "") }));
    const expired = out.some((s) => Number(s.expires) * 1000 < Date.now());
    return result(expired ? "bad" : "good", expired ? `A signature for ${n} has expired.` : `${out.length} signature${out.length > 1 ? "s" : ""} found for ${n}, none expired.`,
      table(["Signs", "Valid from", "Expires", "Key tag", "Algorithm", "Signed by"], out.map((s) => [s.covers, when(s.starts), when(s.expires), s.tag, algorithm(s.alg), s.signer])));
  },
  "nsec-lookup": async ({ domain }) => {
    const n = cleanDomain(domain);
    const list = await fetchRecords(n, "NSEC");
    if (!list.length) return none(n, "NSEC", "It may be unsigned, or use NSEC3 instead (try the NSEC3PARAM lookup).");
    return result("good", found(n, "NSEC", list.length), table(["Next name in the zone", "Record types at this name"], list.map((d) => {
      const [next, ...types] = d.split(/\s+/);
      return [next.replace(/\.$/, ""), types.join(", ")];
    })));
  },
  "nsec3param-lookup": async ({ domain }) => {
    const n = cleanDomain(domain);
    const [first] = await fetchRecords(n, "NSEC3PARAM");
    if (!first) return none(n, "NSEC3PARAM", "It may be unsigned or use plain NSEC. Some DNS companies don't publish it.");
    const [hash, flags, iterations, salt] = first.split(/\s+/);
    const extra = Number(iterations) > 0;
    return result(extra ? "warn" : "good", extra ? `${n} uses ${iterations} extra hashing rounds. Current advice is zero.` : `${n} uses NSEC3 with the recommended settings.`,
      rows([["Hash algorithm", hash === "1" ? "SHA-1" : hash], ["Flags", flags], ["Extra rounds", iterations], ["Salt", salt === "-" ? "None" : salt]]));
  },
};
