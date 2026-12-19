import fs from "fs";
import path from "path";
import type { Snapshot, SnapshotDay } from "@/types/frontier";

const DATA_DIR = path.join(process.cwd(), "src", "data", "snapshots");

function snapshotPath(day: string): string {
  return path.join(DATA_DIR, `daily-${day}.json`);
}

/** All available snapshot days, newest first. */
export function listSnapshotDays(): SnapshotDay[] {
  if (!fs.existsSync(DATA_DIR)) return [];
  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.startsWith("daily-") && f.endsWith(".json"))
    .map((f) => {
      const day = f.replace("daily-", "").replace(".json", "");
      try {
        const data = JSON.parse(
          fs.readFileSync(path.join(DATA_DIR, f), "utf-8")
        ) as Snapshot;
        return { day, fetchedAt: data.fetchedAt, paperCount: data.papers.length };
      } catch {
        return { day };
      }
    })
    .sort((a, b) => b.day.localeCompare(a.day));
}

export function loadSnapshot(day: string): Snapshot | null {
  const file = snapshotPath(day);
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8")) as Snapshot;
  } catch {
    return null;
  }
}

export function loadLatestSnapshot(): Snapshot | null {
  const days = listSnapshotDays();
  if (days.length === 0) return null;
  return loadSnapshot(days[0].day);
}
