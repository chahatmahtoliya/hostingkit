// The small guide and host index that client components may import. Typed here, because an empty JSON list has no type of its own.
import raw from "@/content/search.gen.json";

export type GuideEntry = { id: string; title: string; summary: string; topic: string; tags: string };
const index = raw as unknown as { guides: GuideEntry[]; hosts: string[] };
export default index;
