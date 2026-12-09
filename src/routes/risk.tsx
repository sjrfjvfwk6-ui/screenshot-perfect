import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/verdict/workspace";

export const Route = createFileRoute("/risk")({
  head: () => ({
    meta: [
      { title: "Risk Laboratory | VERDICT" },
      {
        name: "description",
        content:
          "Risk Laboratory — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:title", content: "Risk Laboratory | VERDICT" },
      {
        property: "og:description",
        content:
          "Risk Laboratory — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace section="Risk Laboratory" />;
}
