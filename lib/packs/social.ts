import { result, rows, table, pre, links, UserError } from "../result";
import { tool, f, area, sel, opt, need, num, lines, webUrl, type Pack } from "./def";

const LIMITS: [string, number][] = [["X (Twitter) post", 280], ["Instagram caption", 2200], ["LinkedIn post", 3000], ["Facebook post", 63206], ["YouTube title", 100], ["YouTube description", 5000], ["Instagram bio", 150], ["WhatsApp about", 139]];
const SIZES: Record<string, string[][]> = {
  Instagram: [["Square post", "1080 × 1080"], ["Portrait post", "1080 × 1350"], ["Story or Reel", "1080 × 1920"], ["Profile photo", "320 × 320"]],
  Facebook: [["Shared link or post image", "1200 × 630"], ["Cover photo", "820 × 312"], ["Story", "1080 × 1920"], ["Profile photo", "320 × 320"]],
  YouTube: [["Thumbnail", "1280 × 720"], ["Channel banner", "2560 × 1440"], ["Channel photo", "800 × 800"], ["Shorts", "1080 × 1920"]],
  "X (Twitter)": [["Post image", "1600 × 900"], ["Header", "1500 × 500"], ["Profile photo", "400 × 400"]],
  LinkedIn: [["Shared post image", "1200 × 627"], ["Personal banner", "1584 × 396"], ["Profile photo", "400 × 400"]],
  WhatsApp: [["Status", "1080 × 1920"], ["Profile photo", "500 × 500"]],
};
const videoId = (v: string) => {
  const u = webUrl(v, "a YouTube video link");
  const host = u.hostname.replace(/^(www|m)\./, "");
  const id = host === "youtu.be" ? u.pathname.slice(1) : host === "youtube.com" ? u.searchParams.get("v") || u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1] : "";
  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) throw new UserError("That doesn't look like a YouTube video link.");
  return id;
};
const t = (id: string, name: string, inputs: Parameters<typeof tool>[3], text: Parameters<typeof tool>[4], fn: Parameters<typeof tool>[5]) => tool("social", id, name, inputs, text, fn);

export const socialPack: Pack[] = [
  t("post-length", "Social Post Length Checker", [area("text", "Your post", "Write or paste it here")],
    ["Shows whether your text fits each platform's limit.", "Before posting the same text in several places.", "Counts are close but platforms count links and some symbols differently.", "Text over the limit gets cut off, often at the part with your offer or link."],
    ({ text }) => {
      const n = [...need(text, "your post")].length;
      return result("info", `Your text is ${n} characters.`, table(["Place", "Limit", "Result"], LIMITS.map(([name, max]) => [name, max, n <= max ? `Fits, ${max - n} left` : `Too long by ${n - max}`])));
    }),

  t("thread-splitter", "Thread Splitter", [area("text", "Long text", "Paste your long post"), f("size", "Characters per part", "280", { value: "280", type: "number" })],
    ["Cuts long text into numbered parts at word breaks.", "To post a long idea as a thread.", "Read each part once; move breaks where a sentence reads badly.", "Splitting by hand loses words and breaks sentences in awkward places."],
    ({ text, size }) => {
      const max = num(size, "the part size", 50, 5000) - 8; // room for " (12/12)"
      const parts: string[] = [];
      let current = "";
      for (const word of need(text, "your text").split(/\s+/).flatMap((w) => w.match(new RegExp(`.{1,${max}}`, "gu")) || [])) {
        if (current && current.length + word.length + 1 > max) { parts.push(current); current = word; }
        else current = current ? `${current} ${word}` : word;
      }
      parts.push(current);
      if (parts.length > 99) throw new UserError("That makes more than 99 parts. Use a shorter text.");
      return result("good", `Split into ${parts.length} part${parts.length === 1 ? "" : "s"}.`, ...parts.map((p, i) => pre(parts.length > 1 ? `${p} (${i + 1}/${parts.length})` : p, `Part ${i + 1}`)));
    }),

  t("social-image-sizes", "Social Media Image Sizes", [sel("platform", "Platform", Object.keys(SIZES))],
    ["Lists the recommended picture sizes for each platform.", "Before designing a post, story or banner.", "Sizes are in pixels. Platforms change them now and then, and crop differently on phones.", "The wrong size gets cropped or blurred, often cutting off faces or text."],
    ({ platform }) => result("info", `Recommended sizes for ${platform}, in pixels.`, table(["Use", "Width × height"], SIZES[platform] || []))),

  t("whatsapp-link-generator", "WhatsApp Link Generator", [f("phone", "WhatsApp number with country code", "91 98765 43210"), area("message", "Message already typed for them (optional)", "Hi, I want to order a cake.", opt)],
    ["Makes a link that opens a WhatsApp chat with you.", "For websites, bios, posters and adverts.", "Test the link yourself. Anyone with it can see your number.", "Customers can message you without saving your number first."],
    ({ phone, message }) => {
      const digits = need(phone, "a phone number").replace(/[^\d]/g, "").replace(/^00/, "");
      if (digits.length < 10 || digits.length > 15) throw new UserError("Include the country code, for example 91 before an Indian number.");
      if (digits.length === 10) throw new UserError("Add the country code first, for example 91 for India.");
      const link = `https://wa.me/${digits}${message?.trim() ? `?text=${encodeURIComponent(message.trim())}` : ""}`;
      return result("good", "Your chat link is ready.", pre(link, "Link"), links([["Try the link", link]]));
    }),

  t("mailto-link-generator", "Email Link Generator", [f("to", "Email address", "hello@example.com"), f("subject", "Subject (optional)", "Order enquiry", opt), area("body", "Message (optional)", "", opt)],
    ["Makes a link that opens a new email already addressed to you.", "For a contact button on a website.", "It needs an email app on the visitor's device, so also show the address as text.", "A pre-filled subject helps you sort enquiries and makes writing to you easier."],
    ({ to, subject, body }) => {
      const a = need(to, "an email address");
      if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(a)) throw new UserError("Enter an email address such as hello@example.com.");
      const q = [["subject", subject], ["body", body]].filter(([, v]) => v?.trim()).map(([k, v]) => `${k}=${encodeURIComponent(v!.trim())}`).join("&");
      const link = `mailto:${a}${q ? `?${q}` : ""}`;
      return result("good", "Your email link is ready.", pre(link, "Link"), pre(`<a href="${link.replace(/&/g, "&amp;")}">Email us</a>`, "HTML button"));
    }),

  t("hashtag-cleaner", "Hashtag Cleaner", [area("text", "Words or hashtags, separated by spaces, commas or lines", "cake, #Cake pune bakery, birthday cake")],
    ["Tidies a list into hashtags without repeats.", "Before adding hashtags to a post.", "A few relevant tags usually do better than many general ones. A tag can't contain spaces, so separate with commas to keep phrases together.", "Repeated or broken tags waste space and look careless."],
    ({ text }) => {
      const raw = need(text, "some words");
      const pieces = /[,\n]/.test(raw) ? raw.split(/[,\n]|(?=#)/).flatMap((p) => { const m = p.trim().match(/^(#\S+)\s+(.+)$/); return m ? [m[1], m[2]] : [p]; }) : raw.split(/\s+/);
      const seen = new Map<string, string>();
      for (const p of pieces) {
        const words = p.trim().split(/\s+/).map((w) => w.replace(/[^\p{L}\p{M}\p{N}_]/gu, "")).filter(Boolean);
        const tag = words.length > 1 ? words.map((w) => w[0].toUpperCase() + w.slice(1)).join("") : words[0];
        if (tag && !/^\d+$/.test(tag) && !seen.has(tag.toLowerCase())) seen.set(tag.toLowerCase(), `#${tag}`);
      }
      if (!seen.size) throw new UserError("No usable words found.");
      return result(seen.size > 30 ? "warn" : "good", `${seen.size} hashtag${seen.size === 1 ? "" : "s"}.${seen.size > 30 ? " Instagram allows no more than 30." : ""}`, pre([...seen.values()].join(" "), "Copy"));
    }),

  t("engagement-calculator", "Engagement Rate Calculator", [f("followers", "Followers", "5000", { type: "number" }), f("likes", "Likes", "250", { type: "number" }), f("comments", "Comments", "20", { type: "number" }), f("shares", "Shares and saves (optional)", "10", { type: "number", optional: true })],
    ["Works out what share of followers reacted to a post.", "To compare posts, or check an account before paying for promotion.", "Compare with your own earlier posts; typical rates vary a lot by platform and size.", "A big follower count means little if nobody reacts."],
    ({ followers, likes, comments, shares }) => {
      const fol = num(followers, "followers", 1), total = num(likes, "likes") + num(comments, "comments") + (shares?.trim() ? num(shares, "shares") : 0);
      const rate = (total / fol) * 100;
      return result("info", `Engagement rate: ${rate.toFixed(2)}%.`, rows([["Reactions counted", total], ["Followers", fol], ["Formula", "reactions ÷ followers × 100"]]));
    }),

  t("share-link-generator", "Social Share Link Generator", [f("url", "Page to share", "https://example.com/offer"), f("text", "Text to go with it (optional)", "Diwali offer", opt)],
    ["Creates share links for popular platforms.", "To add share buttons without extra scripts.", "Each link opens the platform's own share screen.", "Plain links give share buttons without third-party tracking scripts slowing your page."],
    ({ url, text }) => {
      const u = encodeURIComponent(webUrl(url).href), s = encodeURIComponent(text?.trim() || "");
      const all: [string, string][] = [["WhatsApp", `https://wa.me/?text=${s}${s ? "%20" : ""}${u}`], ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`], ["X (Twitter)", `https://twitter.com/intent/tweet?url=${u}&text=${s}`], ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`], ["Telegram", `https://t.me/share/url?url=${u}&text=${s}`]];
      return result("good", "Your share links are ready.", pre(all.map(([n, l]) => `<a href="${l.replace(/&/g, "&amp;")}" target="_blank" rel="noopener">Share on ${n}</a>`).join("\n"), "HTML"), links(all.map(([n, l]) => [`Try ${n}`, l])));
    }),

  t("youtube-thumbnail", "YouTube Thumbnail Viewer", [f("url", "Video link", "https://youtu.be/dQw4w9WgXcQ")],
    ["Finds the thumbnail pictures of a video.", "To check your own thumbnail or recover a lost copy.", "The largest size exists only for some videos. Other people's thumbnails are their property.", "Seeing the thumbnail at small sizes shows whether its text can still be read."],
    ({ url }) => {
      const id = videoId(url), at = (n: string) => `https://i.ytimg.com/vi/${id}/${n}.jpg`;
      return result("good", "Thumbnail found for this video link.", { image: { src: at("hqdefault"), alt: "Video thumbnail" } }, links([["Largest (1280 × 720, if available)", at("maxresdefault")], ["Medium (480 × 360)", at("hqdefault")], ["Small (320 × 180)", at("mqdefault")]], "Open sizes"));
    }),

  t("youtube-time-link", "YouTube Timestamp Link", [f("url", "Video link", "https://youtu.be/dQw4w9WgXcQ"), f("time", "Start at (minutes:seconds)", "1:30")],
    ["Makes a link that starts a video at a chosen moment.", "To point someone to one part of a long video.", "Write the time as seconds, m:ss or h:mm:ss.", "People are far more likely to watch the part that matters if they don't have to hunt for it."],
    ({ url, time }) => {
      const id = videoId(url), parts = need(time, "a start time").split(":");
      if (parts.length > 3 || parts.some((p) => !/^\d+$/.test(p))) throw new UserError("Write the time like 90, 1:30 or 1:02:30.");
      const secs = parts.reduce((a, p) => a * 60 + Number(p), 0);
      const link = `https://youtu.be/${id}?t=${secs}`;
      return result("good", `Starts ${secs} seconds in.`, pre(link, "Link"), links([["Try it", link]]));
    }),

  t("bio-formatter", "Bio and Caption Line Break Formatter", [area("text", "Your bio or caption, with the line breaks you want", "Fresh cakes daily\n\nOrder on WhatsApp")],
    ["Keeps your empty lines when pasting into apps that remove them.", "For Instagram bios and captions.", "Copy the result and paste it straight into the app. Blank lines hold an invisible character.", "Neat line breaks make a bio readable at a glance."],
    ({ text }) => {
      const out = lines(need(text, "your text")).map((l) => l.trimEnd() || "⠀").join("\n");
      return result([...out].length > 2200 ? "warn" : "good", `${[...out].length} characters. Instagram allows 150 in a bio and 2,200 in a caption.`, pre(out, "Copy"));
    }),
];
