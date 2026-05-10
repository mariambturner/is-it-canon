import { useState } from "react";
import { EmptyState } from "../components/EmptyState";
import { GraphCanvas } from "../components/GraphCanvas";
import { prettyStatus } from "../components/StatusBadge";
import { useArchive } from "../data/ArchiveContext";
import { entityTypes, type EntityType } from "../data/schema";

export function GraphPage() {
  const { currentWorld, worldEntities, worldRelationships } = useArchive();
  const [enabledTypes, setEnabledTypes] = useState<EntityType[]>(["character", "place", "rule", "faction", "object", "event"]);

  if (!currentWorld) return <EmptyState title="No world open">Choose a world before opening the graph.</EmptyState>;

  function toggleType(type: EntityType) {
    setEnabledTypes((current) => current.includes(type) ? current.filter((item) => item !== type) : [...current, type]);
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1>Graph</h1>
          <p className="lede">A simple map of entity relationships. Click a node to open its detail page.</p>
        </div>
      </div>
      <section className="panel stack">
        <div className="filter-row">
          {entityTypes.map((type) => (
            <label className="badge" key={type}>
              <input type="checkbox" checked={enabledTypes.includes(type)} onChange={() => toggleType(type)} />
              {prettyStatus(type)}
            </label>
          ))}
        </div>
        {worldEntities.length === 0 ? (
          <EmptyState title="No graph yet">Add entities and relationships to see the world web.</EmptyState>
        ) : (
          <div className="graph-wrap">
            <GraphCanvas entities={worldEntities} relationships={worldRelationships} enabledTypes={enabledTypes} />
          </div>
        )}
      </section>
    </div>
  );
}

