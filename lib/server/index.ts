import { moreTools } from "./more";
import { doctorTools } from "./doctor";
import { seoTools } from "./seo";
import { mailTools } from "./mail";
import { recordTools } from "./records";
import { lookupTools } from "./lookups";
import { domainTools } from "./domain";
import { networkTools } from "./network";
import { webTools } from "./web";
import type { Handlers } from "./types";

export const handlers: Handlers = { ...domainTools, ...networkTools, ...webTools, ...moreTools, ...lookupTools, ...recordTools, ...doctorTools, ...seoTools, ...mailTools };
