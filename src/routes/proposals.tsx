import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/verdict/workspace";

export const Route = createFileRoute("/proposals")({
  head: () => ({
    meta: [
      { title: "Investment Proposals | VERDICT" },
      {
        name: "description",
        content:
          "Investment Proposals — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:title", content: "Investment Proposals | VERDICT" },
      {
        property: "og:description",
        content:
          "Investment Proposals — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace section="Investment Proposals" />;
}
