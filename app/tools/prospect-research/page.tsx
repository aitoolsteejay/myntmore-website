import type { Metadata } from "next";
import { withPageSeo } from "@/lib/page-seo";
import JsonLd from "../../components/JsonLd";
import { buildWebApplicationSchema } from "@/lib/schema";
import { buildToolSocialMetadata } from "@/lib/tool-social-metadata";
import InnerLayout from "../../components/InnerLayout";
import Breadcrumbs from "../../components/Breadcrumbs";
import ProspectResearchClient from "./ProspectResearchClient";
import { jakarta } from "../../fonts/jakarta";
import pageCopy from "@/content/page-copy/toolProspectResearch.json";

// This page's text is edited in the admin ("Free Prospect Research Tool") and lives in content/page-copy/toolProspectResearch.json.
const copy = pageCopy;

const TITLE = "Free Prospect Research Tool: 10 Ready Buyers";
const DESCRIPTION = "Enter your company and get ten companies that match your ideal customer and show a recent buying signal, each with a dated source for every answer.";

export const metadata: Metadata = withPageSeo("/tools/prospect-research", {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "prospect research tool",
    "free prospect research",
    "b2b prospect research",
    "find b2b prospects",
    "buying signals tool",
    "ai lead research tool",
    "ideal customer prospect list",
    "free b2b lead finder",
    "sales prospecting tool",
    "account research tool",
  ],
  alternates: { canonical: "https://www.myntmore.com/tools/prospect-research" },
  ...buildToolSocialMetadata(TITLE, DESCRIPTION, "/tools/prospect-research"),
});

const APP_SCHEMA = buildWebApplicationSchema({
  name: "Prospect Research Tool",
  description: DESCRIPTION,
  url: "https://www.myntmore.com/tools/prospect-research",
});

export default function ProspectResearchPage() {
  return (
    <InnerLayout>
      <JsonLd data={APP_SCHEMA} />
      {/* The tool uses Plus Jakarta Sans and calmer weights than the rest of the site: no 900-weight
          headings and no wide-tracked capitals. The overrides below are scoped to this wrapper only. */}
      <div className={`${jakarta.variable} pr-tool font-[family-name:var(--font-jakarta)] [&_.font-black]:font-bold [&_.tracking-widest]:tracking-wide [&_h1]:tracking-[-0.02em]`}>
        <div className="px-4 pt-32">
          <div className="mx-auto max-w-5xl">
            <Breadcrumbs items={[{ label: copy.s01.t01, href: "/resources/tools" }, { label: copy.s01.t02, href: "/tools/prospect-research" }]} />
          </div>
        </div>
        <ProspectResearchClient />
      </div>
    </InnerLayout>
  );
}
