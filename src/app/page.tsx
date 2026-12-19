import { listSnapshotDays, loadLatestSnapshot } from "@/lib/data";
import { FrontierHome } from "@/components/frontier/FrontierHome";
import type { Snapshot } from "@/types/frontier";

const EMPTY_SNAPSHOT: Snapshot = {
  papers: [],
  snapshotDay: new Date().toISOString().slice(0, 10),
};

export default async function Home() {
  const snapshot = loadLatestSnapshot() ?? EMPTY_SNAPSHOT;
  const days = listSnapshotDays();
  return <FrontierHome initialSnapshot={snapshot} days={days} />;
}
