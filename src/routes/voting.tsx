import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/verdict/workspace";

export const Route = createFileRoute("/voting")({
  head: () => ({
    meta: [
      { title: "Voting Room | VERDICT" },
      {
        name: "description",
        content:
          "Voting Room — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:title", content: "Voting Room | VERDICT" },
      {
        property: "og:description",
        content:
          "Voting Room — evidence-based collaborative investment decisions for student investment clubs. Educational use only.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace section="Voting Room" />;
}
