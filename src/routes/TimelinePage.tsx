import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { StatusBadge } from "../components/StatusBadge";
import { useArchive } from "../data/ArchiveContext";

export function TimelinePage() {
  const { currentWorld, worldEntities, worldClaims, worldSources } = useArchive();

  if (!currentWorld) return <EmptyState title="No world open">Choose a world before opening the timeline.</EmptyState>;

  const eventEntities = worldEntities
    .filter((entity) => entity.type === "event")
    .sort((a, b) => (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999) || a.name.localeCompare(b.name));
  const scopedClaims = worldClaims.filter((claim) => claim.timeScope);
  const datedSources = worldSources.filter((source) => source.dateInWorld);

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1>Timeline</h1>
          <p className="lede">Events, dated sources, and claims with time scope, arranged for continuity review.</p>
        </div>
      </div>
      <section className="panel stack">
        {eventEntities.length === 0 && scopedClaims.length === 0 && datedSources.length === 0 ? (
          <EmptyState title="No timeline records yet">Add event entities, source dates, or claim time scopes.</EmptyState>
        ) : (
          <div className="timeline">
            {eventEntities.map((entity) => (
              <div className="timeline-item card" key={entity.id}>
                <Link className="card-title" to={`/entities/${entity.id}`}>{entity.name}</Link>
                <div className="small muted">Event {entity.sortOrder ? `· order ${entity.sortOrder}` : ""}</div>
                <StatusBadge status={entity.status} />
              </div>
            ))}
            {datedSources.map((source) => (
              <div className="timeline-item card" key={source.id}>
                <Link className="card-title" to={`/sources/${source.id}`}>{source.title}</Link>
                <div className="small muted">Source date: {source.dateInWorld}</div>
              </div>
            ))}
            {scopedClaims.map((claim) => (
              <div className="timeline-item card" key={claim.id}>
                <Link className="card-title" to={`/claims/${claim.id}`}>{claim.title}</Link>
                <div className="small muted">Claim time: {claim.timeScope}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

