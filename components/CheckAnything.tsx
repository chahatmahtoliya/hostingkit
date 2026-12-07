"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ResultView from "./ResultView";
import Icon from "./Icon";
import { why } from "@/lib/why";
import { toolById } from "@/lib/catalog";
import { runTool, errorText } from "@/lib/run";
import type { Result } from "@/lib/result";

type Check = { id: string; value: string };
type Match = { kind: string; checks: Check[] };
type State = { data?: Result; error?: string };

// Typed commands such as "mx: gmail.com", as on MxToolbox.
const COMMANDS: Record<string, string> = {
  a: "a-lookup", aaaa: "aaaa-lookup", arin: "ip-block", asn: "asn-lookup", bimi: "bimi", blacklist: "blacklist", blocklist: "blacklist", cname: "cname-check", dkim: "dkim", dmarc: "dmarc", dns: "ns-health",
  domain: "email-health", http: "status-code", https: "https-check", "mta-sts": "mta-sts", mx: "mx-check", ping: "ping", ptr: "reverse-dns", smtp: "smtp-test", soa: "soa-lookup", spf: "spf", tcp: "port-check",
  tlsrpt: "tls-rpt", txt: "txt-check", whois: "whois", srv: "srv-lookup", dnskey: "dnskey-lookup", ds: "ds-lookup", loc: "loc-lookup", cert: "cert-lookup", ipseckey: "ipseckey-lookup", rrsig: "rrsig-lookup",
  nsec: "nsec-lookup", nsec3param: "nsec3param-lookup", llmstxt: "llms-txt", robotsai: "ai-robots",
};

// Works out what was pasted, so the right checks can run.
export function recognise(raw: string): Match | null {
  const v = raw.trim();
  if (!v) return null;
  // Not "https://…", which is a page address rather than a command.
  const typed = v.match(/^([a-z0-9-]+):(?!\/\/)\s*(\S+)$/i);
  const command = typed?.[1].toLowerCase();
  if (typed && command && Object.hasOwn(COMMANDS, command)) return { kind: `the “${command}” command`, checks: [{ id: COMMANDS[command], value: typed[2] }] };
  const all = (ids: string[], value = v): Check[] => ids.map((id) => ({ id, value }));
  if (/^eyJ[\w-]+\.[\w-]+\.[\w-]*$/.test(v)) return { kind: "a login token (JWT)", checks: all(["jwt"]) };
  if (/^[[{]/.test(v)) return { kind: "JSON", checks: all(["json"]) };
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(v) || (/^[\da-f:]+$/i.test(v) && v.split(":").length > 2))
    return { kind: "an IP address", checks: all(["ip-lookup", "ip-location", "reverse-dns", "blacklist", "reverse-ip"]) };
  if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v))
    return { kind: "an email address", checks: [...all(["email-validator", "disposable-email"]), ...all(["mx-check", "deliverability"], v.split("@")[1])] };
  if (/^https?:\/\/\S+$/i.test(v)) return { kind: "a page address", checks: all(["status-code", "redirects", "response-time", "meta-tags", "security-headers", "page-size"]) };
  if (/^([a-z\d-]+\.)+[a-z]{2,}\/?$/i.test(v))
    return { kind: "a domain name", checks: all(["website-down", "ssl-check", "https-check", "dns-lookup", "dnssec", "caa-check", "ipv6-check", "whois", "domain-expiry", "hosting-checker", "response-time", "security-headers", "meta-tags", "deliverability"], v.replace(/\/$/, "")) };
  return null;
}

// The tool's first field takes the value; any dropdown keeps its first choice.
function inputFor({ id, value }: Check) {
  const [first, ...rest] = toolById(id)!.inputs;
  // "tcp: example.com:443" carries both the host and the port.
  const port = id === "port-check" ? value.match(/^(.+):(\d{1,5})$/) : null;
  return Object.fromEntries([[first.name, port ? port[1] : value], ...rest.map((f) => [f.name, port && f.name === "port" ? port[2] : (f.options?.[0] ?? f.value ?? "")])]);
}

// One click fills the box, so a first visit shows what it accepts.
const EXAMPLES = ["example.com", "8.8.8.8", "mx: gmail.com"];

const WORD = { good: "Good", warn: "Look", bad: "Problem", info: "Info" };

export default function CheckAnything({ children, links }: { children: React.ReactNode; links: React.ReactNode }) {
  const [q, setQ] = useState("");
  const [report, setReport] = useState<{ value: string; match: Match } | null>(null);
  const [states, setStates] = useState<Record<string, State>>({});
  const router = useRouter();
  const run = useRef(0);
  const match = recognise(q);
  // Before anything is typed, the panel shows what a domain name would get.
  const lineup = (match ?? recognise("example.com")!).checks;

  async function checkAll(m: Match) {
    const mine = ++run.current;
    setReport({ value: q.trim(), match: m });
    setStates({});
    const queue = [...m.checks];
    // A few at a time: the server can only open so many connections at once.
    const worker = async () => {
      for (let c = queue.shift(); c && mine === run.current; c = queue.shift()) {
        const { id } = c;
        const state: State = await runTool(id, inputFor(c)).then((data) => ({ data }), (e) => ({ error: errorText(e) }));
        if (mine === run.current) setStates((s) => ({ ...s, [id]: state }));
      }
    };
    await Promise.all([worker(), worker(), worker()]);
  }

  // The value is handed over inside this tab, never in the address, so it stays out of server logs.
  function open({ id, value }: Check) {
    const field = toolById(id)!.inputs[0].name;
    try { sessionStorage.setItem("prefill", JSON.stringify({ id, field, value })); } catch { /* storage blocked */ }
    router.push(`/tools/${id}`);
  }

  const done = Object.keys(states).length;
  const total = report?.match.checks.length ?? 0;

  return (
    <>
      <form className="anything" data-clarity-mask="true" onSubmit={(e) => { e.preventDefault(); if (match) checkAll(match); else if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`); else document.getElementById("anything")?.focus(); }}>
        {children}
        <label htmlFor="anything">Domain, web address, IP address or email</label>
        <div className="anything-row">
          <Icon name="search" />
          <input id="anything" value={q} onChange={(e) => setQ(e.target.value)} placeholder="yourname.com" autoComplete="off" autoCapitalize="off" spellCheck={false} />
          <button type="submit" className="btn">{match ? (match.checks.length === 1 ? "Run check" : `Run ${match.checks.length} checks`) : q.trim() ? "Search" : "Check"}</button>
        </div>
        <div className="anything-under">
          {!q && <>Try:{EXAMPLES.map((x) => <button type="button" key={x} onClick={() => { setQ(x); document.getElementById("anything")?.focus(); }}>{x}</button>)}</>}
          <p aria-live="polite">{match ? `That looks like ${match.kind}.` : ""}</p>
        </div>
        <div className={match ? "lineup lit" : "lineup"}>
          <p id="lineup-title">{match ? "Ready to run" : "A domain name gets these checks"}</p>
          <ul aria-labelledby="lineup-title">{lineup.map(({ id }) => <li key={id}>{toolById(id)!.name}</li>)}</ul>
        </div>
        <nav className="anything-links" aria-label="Browse">{links}</nav>
      </form>

      {report && (
        <section className="report" data-clarity-mask="true" aria-label={`Results for ${report.value}`}>
          <h2>Results for {report.value.length > 60 ? `${report.value.slice(0, 60)}…` : report.value}</h2>
          <p role="status">{done < total ? `${done} of ${total} checks finished…` : `All ${total} checks finished.`}</p>
          <ul className="overview">
            {report.match.checks.map(({ id }) => {
              const s = states[id];
              const status = s?.data?.status ?? (s?.error ? "failed" : "wait");
              return (
                <li key={id}>
                  <a href={`#r-${id}`} className={status}>
                    <b>{s?.data ? WORD[s.data.status] : s?.error ? "Couldn't check" : "Checking…"}</b>
                    <span>{toolById(id)!.name}</span>
                  </a>
                </li>
              );
            })}
          </ul>
          {report.match.checks.map((c) => {
            const s = states[c.id];
            return (
              <article key={c.id} id={`r-${c.id}`}>
                <div className="report-head">
                  <h3>{toolById(c.id)!.name}</h3>
                  <button type="button" className="link" onClick={() => open(c)}>Open this tool</button>
                </div>
                <p className="report-what">{toolById(c.id)!.what}</p>
                <details className="report-why"><summary>Why this matters</summary><p>{why[c.id]}</p></details>
                {!s && <p className="loading">Checking…</p>}
                {s?.error && <p className="verdict bad">{s.error}</p>}
                {s?.data && <ResultView data={s.data} />}
              </article>
            );
          })}
        </section>
      )}
    </>
  );
}
