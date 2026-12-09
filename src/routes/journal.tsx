import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/verdict/workspace";

export const Route = createFileRoute("/journal")({
  head: () => ({
    meta: [
      { title: "Decision Journal | VERDICT" },
      {
        name: "description",
        content:
          "Decision Journal — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:title", content: "Decision Journal | VERDICT" },
      {
        property: "og:description",
        content:
          "Decision Journal — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace section="Decision Journal" />;
}
