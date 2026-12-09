import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/verdict/workspace";

export const Route = createFileRoute("/verdict")({
  head: () => ({
    meta: [
      { title: "Final Verdict | VERDICT" },
      {
        name: "description",
        content:
          "Final Verdict — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:title", content: "Final Verdict | VERDICT" },
      {
        property: "og:description",
        content:
          "Final Verdict — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace section="Final Verdict" />;
}
