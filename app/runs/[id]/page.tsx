import { getRun } from "@/lib/store";
import { RunView } from "@/components/RunView";

export const dynamic = "force-dynamic";

export default async function RunPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let initial = null;
  try {
    initial = await getRun(id);
  } catch {
    initial = null;
  }
  return <RunView id={id} initial={initial} />;
}
