import type { EntityType } from "../data/schema";
import { prettyStatus } from "./StatusBadge";

export function EntityTypeBadge({ type }: { type: EntityType }) {
  return <span className="badge">{prettyStatus(type)}</span>;
}

