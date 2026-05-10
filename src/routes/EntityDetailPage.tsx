import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { ClaimCard, SourceCard } from "../components/Cards";
import { EmptyState } from "../components/EmptyState";
import { EntityTypeBadge } from "../components/EntityTypeBadge";
import { prettyStatus } from "../components/StatusBadge";
import { StatusBadge } from "../components/StatusBadge";
import { TagRow } from "../components/TagPill";
import { useArchive } from "../data/ArchiveContext";
import { createId, nowIso } from "../data/db";
import { relationshipTypes, type RelationshipType } from "../data/schema";
import { entityName, sourceNames } from "./routeHelpers";

export function EntityDetailPage() {
  const {
    worldEntities,
    worldClaims,
    worldSources,
    worldRelationships,
    worldContradictions,
    upsertRelationship,
    deleteRelationship,
  } = useArchive();
  const params = useParams();
  const [toEntityId, setToEntityId] = useState("");
  const [relationshipType, setRelationshipType] = useState<RelationshipType>("related_to");
  const [relationshipNotes, setRelationshipNotes] = useState("");
  const entity = worldEntities.find((item) => item.id === params.entityId);

  if (!entity) {
    return <EmptyState title="Entity not found">The archive could not find that entity.</EmptyState>;
  }

  const claims = worldClaims.filter((claim) => claim.subjectEntityId === entity.id || claim.linkedEntityIds.includes(entity.id));
  const sources = worldSources.filter((source) => source.linkedEntityIds.includes(entity.id));
  const relationships = worldRelationships.filter((relationship) => relationship.fromEntityId === entity.id || relationship.toEntityId === entity.id);
  const claimIds = new Set(claims.map((claim) => claim.id));
  const contradictions = worldContradictions.filter((item) => claimIds.has(item.claimAId) || (item.claimBId && claimIds.has(item.claimBId)));
  const relationshipTargets = worldEntities.filter((item) => item.id !== entity.id);

  async function handleAddRelationship(event: FormEvent) {
    event.preventDefault();
    if (!toEntityId) return;
    const activeEntity = worldEntities.find((item) => item.id === params.entityId);
    if (!activeEntity) return;
    const now = nowIso();
    await upsertRelationship({
      id: createId("rel"),
      worldId: activeEntity.worldId,
      fromEntityId: activeEntity.id,
      toEntityId,
      type: relationshipType,
      status: "canon",
      notes: relationshipNotes.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    });
    setToEntityId("");
    setRelationshipType("related_to");
    setRelationshipNotes("");
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1>{entity.name}</h1>
          <div className="actions-row" style={{ marginTop: 10 }}>
            <EntityTypeBadge type={entity.type} />
            <StatusBadge status={entity.status} />
          </div>
          {entity.aliases.length > 0 ? <p className="muted">Aliases: {entity.aliases.join(", ")}</p> : null}
          <TagRow tags={entity.tags} />
        </div>
        <Link className="button" to="/entities">Back to Entities</Link>
      </div>

      {entity.longDescription || entity.shortDescription ? (
        <section className="panel">
          <h2>Summary</h2>
          <p className="muted">{entity.longDescription || entity.shortDescription}</p>
        </section>
      ) : null}

      <div className="split-layout">
        <section className="panel stack">
          <h2>Canon Claims</h2>
          {claims.length === 0 ? (
            <EmptyState title="No claims yet">This entity has not been tied to a canon claim.</EmptyState>
          ) : claims.map((claim) => (
            <ClaimCard
              key={claim.id}
              claim={claim}
              entityName={entityName(worldEntities, claim.subjectEntityId)}
              sourceNames={sourceNames(worldSources, claim.sourceIds)}
            />
          ))}
        </section>
        <aside className="stack">
          <section className="panel stack">
            <h2>Relationships</h2>
            <form className="form" onSubmit={(event) => void handleAddRelationship(event)}>
              <div className="form-grid">
                <label className="field">
                  <span>Type</span>
                  <select value={relationshipType} onChange={(event) => setRelationshipType(event.target.value as RelationshipType)}>
                    {relationshipTypes.map((type) => <option key={type} value={type}>{prettyStatus(type)}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>Entity</span>
                  <select value={toEntityId} onChange={(event) => setToEntityId(event.target.value)}>
                    <option value="">Choose an entity</option>
                    {relationshipTargets.map((target) => <option key={target.id} value={target.id}>{target.name}</option>)}
                  </select>
                </label>
              </div>
              <label className="field">
                <span>Notes</span>
                <input value={relationshipNotes} onChange={(event) => setRelationshipNotes(event.target.value)} />
              </label>
              <button className="button" type="submit" disabled={!toEntityId}><Plus size={16} /> Add Relationship</button>
            </form>
            {relationships.length === 0 ? (
              <p className="muted">No relationships yet.</p>
            ) : relationships.map((relationship) => {
              const otherId = relationship.fromEntityId === entity.id ? relationship.toEntityId : relationship.fromEntityId;
              return (
                <div className="card stack" key={relationship.id}>
                  <div className="card-header">
                    <div>
                      <strong>{relationship.type.replace(/_/g, " ")}</strong>: {entityName(worldEntities, otherId) ?? "Record no longer found"}
                      {relationship.notes ? <div className="small muted">{relationship.notes}</div> : null}
                    </div>
                    <button className="icon-button" type="button" aria-label="Delete relationship" onClick={() => void deleteRelationship(relationship.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </section>
          <section className="panel stack">
            <h2>Sources</h2>
            {sources.length === 0 ? <p className="muted">No linked sources yet.</p> : sources.map((source) => <SourceCard key={source.id} source={source} claimCount={worldClaims.filter((claim) => claim.sourceIds.includes(source.id)).length} />)}
          </section>
          <section className="panel stack">
            <h2>Contradictions</h2>
            {contradictions.length === 0 ? <p className="muted">No contradictions linked to this entity.</p> : contradictions.map((item) => <Link className="card" key={item.id} to="/contradictions">{item.title}</Link>)}
          </section>
        </aside>
      </div>
    </div>
  );
}
