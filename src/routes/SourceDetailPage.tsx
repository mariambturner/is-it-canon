import { Link, useParams } from "react-router-dom";
import { ClaimCard } from "../components/Cards";
import { EmptyState } from "../components/EmptyState";
import { StatusBadge } from "../components/StatusBadge";
import { TagRow } from "../components/TagPill";
import { useArchive } from "../data/ArchiveContext";
import { entityName, sourceNames } from "./routeHelpers";

export function SourceDetailPage() {
  const { worldSources, worldEntities, worldClaims } = useArchive();
  const params = useParams();
  const source = worldSources.find((item) => item.id === params.sourceId);

  if (!source) return <EmptyState title="Source not found">The archive could not find that source.</EmptyState>;

  const claims = worldClaims.filter((claim) => claim.sourceIds.includes(source.id));
  const linkedEntities = worldEntities.filter((entity) => source.linkedEntityIds.includes(entity.id));

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1>{source.title}</h1>
          <div className="actions-row" style={{ marginTop: 10 }}>
            <StatusBadge status={source.status} />
            <span className="badge">{source.type}</span>
            {source.citationLabel ? <span className="badge">{source.citationLabel}</span> : null}
          </div>
          <TagRow tags={source.tags} />
        </div>
        <Link className="button" to="/sources">Back to Sources</Link>
      </div>
      <div className="split-layout">
        <section className="panel stack">
          <h2>Excerpt</h2>
          <p className="muted">{source.excerpt || "No excerpt yet."}</p>
          {source.notes ? (
            <>
              <h2>Notes</h2>
              <p className="muted">{source.notes}</p>
            </>
          ) : null}
          <h2>Claims From This Source</h2>
          {claims.length === 0 ? <EmptyState title="No claims cite this source">Add a claim and link it here.</EmptyState> : claims.map((claim) => (
            <ClaimCard key={claim.id} claim={claim} entityName={entityName(worldEntities, claim.subjectEntityId)} sourceNames={sourceNames(worldSources, claim.sourceIds)} />
          ))}
        </section>
        <aside className="panel stack">
          <h2>Linked Entities</h2>
          {linkedEntities.length === 0 ? <p className="muted">No linked entities yet.</p> : linkedEntities.map((entity) => (
            <Link className="card" key={entity.id} to={`/entities/${entity.id}`}>
              <strong>{entity.name}</strong>
              <div className="small muted">{entity.type}</div>
            </Link>
          ))}
          {source.dateInWorld ? <p className="small muted">Date in world: {source.dateInWorld}</p> : null}
          {source.realDate ? <p className="small muted">Real date: {source.realDate}</p> : null}
        </aside>
      </div>
    </div>
  );
}

