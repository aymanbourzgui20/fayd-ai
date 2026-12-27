import { DemoWorkspace } from "@/components/demo-workspace";
export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  const params = await searchParams;
  return <DemoWorkspace showSample={params.session === "sample"} />;
}
