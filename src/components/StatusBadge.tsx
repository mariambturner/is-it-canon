import type { CanonStatus } from "../data/schema";
import { statusCopy } from "../data/schema";

export function prettyStatus(status: string): string {
  return status.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export function StatusBadge({ status }: { status: CanonStatus }) {
  return (
    <span className={`badge status-${status}`} title={statusCopy[status]}>
      {prettyStatus(status)}
    </span>
  );
}

