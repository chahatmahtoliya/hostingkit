// Cloudflare Workers can't read a server's certificate through their TLS API. TLS 1.2 sends the
// certificate unencrypted, so we start a 1.2 handshake over a plain socket and read it.
import { connect } from "node:net";
import { X509Certificate, randomBytes } from "node:crypto";

const u16 = (n: number) => Buffer.from([(n >> 8) & 255, n & 255]);
const vec = (b: Buffer, lenBytes: 1 | 2 | 3) => Buffer.concat([Buffer.from(Array.from({ length: lenBytes }, (_, i) => (b.length >> (8 * (lenBytes - 1 - i))) & 255)), b]);
const words = (list: number[]) => Buffer.concat(list.map(u16));
const ext = (type: number, body: Buffer) => Buffer.concat([u16(type), vec(body, 2)]);

function clientHello(name: string) {
  const sni = vec(Buffer.concat([Buffer.from([0]), vec(Buffer.from(name), 2)]), 2);
  const extensions = Buffer.concat([
    ext(0, sni),
    ext(10, vec(words([29, 23, 24, 25]), 2)),
    ext(11, vec(Buffer.from([0]), 1)),
    ext(13, vec(words([0x0403, 0x0503, 0x0603, 0x0804, 0x0805, 0x0806, 0x0401, 0x0501, 0x0601, 0x0807]), 2)),
    ext(0xff01, Buffer.from([0])),
  ]);
  const body = Buffer.concat([
    u16(0x0303), randomBytes(32), Buffer.from([0]),
    vec(words([0xc02b, 0xc02f, 0xc02c, 0xc030, 0xcca9, 0xcca8, 0xc013, 0xc014, 0x009c, 0x009d, 0x002f, 0x0035]), 2),
    vec(Buffer.from([0]), 1), vec(extensions, 2),
  ]);
  const handshake = Buffer.concat([Buffer.from([1]), vec(body, 3)]);
  return Buffer.concat([Buffer.from([22, 3, 1]), vec(handshake, 2)]);
}

/** The certificate chain a server presents, leaf first. Null if it can't be read this way. */
export function readChain(address: string, name: string, port = 443): Promise<X509Certificate[] | null> {
  return new Promise((resolve) => {
    let raw = Buffer.alloc(0), settled = false;
    const s = connect({ host: address, port });
    const done = (v: X509Certificate[] | null) => { if (settled) return; settled = true; clearTimeout(timer); s.destroy(); resolve(v); };
    const timer = setTimeout(() => done(null), 8000);
    s.once("connect", () => s.write(clientHello(name)));
    s.once("error", () => done(null));
    s.once("close", () => done(null));
    s.on("data", (chunk: Buffer) => {
      raw = Buffer.concat([raw, chunk]);
      if (raw.length > 100_000) return done(null);
      const parts: Buffer[] = [];
      for (let i = 0; i + 5 <= raw.length; ) {
        const len = raw.readUInt16BE(i + 3);
        if (raw[i] === 21) return done(null); // alert: the server refused
        if (i + 5 + len > raw.length) break;
        if (raw[i] === 22) parts.push(raw.subarray(i + 5, i + 5 + len));
        i += 5 + len;
      }
      const data = Buffer.concat(parts);
      for (let i = 0; i + 4 <= data.length; ) {
        const len = data.readUIntBE(i + 1, 3);
        if (i + 4 + len > data.length) return;
        if (data[i] === 11) {
          const msg = data.subarray(i + 4, i + 4 + len);
          const chain: X509Certificate[] = [];
          try {
            for (let j = 3; j + 3 <= msg.length; ) {
              const n = msg.readUIntBE(j, 3);
              chain.push(new X509Certificate(msg.subarray(j + 3, j + 3 + n)));
              j += 3 + n;
            }
          } catch { return done(null); }
          return done(chain.length ? chain : null);
        }
        i += 4 + len;
      }
    });
  });
}
