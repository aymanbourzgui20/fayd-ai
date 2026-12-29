import { DemoWorkspace } from "@/components/demo-workspace";
import { DirectionalTransition } from "@/components/view-transition-shell";

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  const params = await searchParams;
  return (
    <DirectionalTransition>
      <DemoWorkspace showSample={params.session === "sample"} />
    </DirectionalTransition>
  );
}
