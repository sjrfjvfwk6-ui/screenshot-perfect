import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/verdict/workspace";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | VERDICT" },
      {
        name: "description",
        content:
          "Dashboard — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:title", content: "Dashboard | VERDICT" },
      {
        property: "og:description",
        content:
          "Dashboard — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace section="Dashboard" />;
}
