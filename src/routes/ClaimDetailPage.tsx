import { Link, useParams } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { StatusBadge } from "../components/StatusBadge";
import { TagRow } from "../components/TagPill";
import { useArchive } from "../data/ArchiveContext";
import { entityName } from "./routeHelpers";

export function ClaimDetailPage() {
  const { worldClaims, worldEntities, worldSources, worldPredicates, worldContradictions } = useArchive();
  const params = useParams();
  const claim = worldClaims.find((item) => item.id === params.claimId);

  if (!claim) return <EmptyState title="Claim not found">The archive could not find that claim.</EmptyState>;

  const predicate = worldPredicates.find((item) => item.id === claim.predicateId);
  const sources = worldSources.filter((source) => claim.sourceIds.includes(source.id));
  const entities = worldEntities.filter((entity) => claim.linkedEntityIds.includes(entity.id));
  const contradictions = worldContradictions.filter((item) => item.claimAId === claim.id || item.claimBId === claim.id);

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1>{claim.title}</h1>
          <div className="actions-row" style={{ marginTop: 10 }}>
            <StatusBadge status={claim.status} />
            <span className="badge">{claim.confidence} confidence</span>
          </div>
          <TagRow tags={claim.tags} />
        </div>
        <Link className="button" to="/claims">Back to Claims</Link>
      </div>
      <div className="split-layout">
        <section className="panel stack">
          <h2>Claim Text</h2>
          <p className="muted">{claim.text}</p>
          {claim.exceptionText ? (
            <>
              <h2>Exception</h2>
              <p className="muted">{claim.exceptionText}</p>
            </>
          ) : null}
          <h2>Structured Fact</h2>
          <div className="card">
            <div><strong>Subject:</strong> {entityName(worldEntities, claim.subjectEntityId) ?? "Not set"}</div>
            <div><strong>Predicate:</strong> {predicate?.label ?? "Not set"}</div>
            <div><strong>Object:</strong> {entityName(worldEntities, claim.objectEntityId) ?? claim.valueText ?? "Not set"}</div>
            <div><strong>Polarity:</strong> {claim.polarity}</div>
            {claim.scopeNote ? <div><strong>Scope:</strong> {claim.scopeNote}</div> : null}
            {claim.timeScope ? <div><strong>Time:</strong> {claim.timeScope}</div> : null}
          </div>
        </section>
        <aside className="stack">
          <section className="panel stack">
            <h2>Sources</h2>
            {sources.length === 0 ? <p className="muted">This claim has no source yet.</p> : sources.map((source) => <Link className="card" key={source.id} to={`/sources/${source.id}`}>{source.title}</Link>)}
          </section>
          <section className="panel stack">
            <h2>Linked Entities</h2>
            {entities.length === 0 ? <p className="muted">No linked entities yet.</p> : entities.map((entity) => <Link className="card" key={entity.id} to={`/entities/${entity.id}`}>{entity.name}</Link>)}
          </section>
          <section className="panel stack">
            <h2>Contradictions</h2>
            {contradictions.length === 0 ? <p className="muted">No contradictions linked to this claim.</p> : contradictions.map((item) => <Link className="card" key={item.id} to="/contradictions">{item.title}</Link>)}
          </section>
        </aside>
      </div>
    </div>
  );
}

