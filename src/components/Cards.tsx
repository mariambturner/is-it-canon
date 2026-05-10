import { Link } from "react-router-dom";
import type { Claim, Contradiction, Entity, Source } from "../data/schema";
import { EntityTypeBadge } from "./EntityTypeBadge";
import { prettyStatus, StatusBadge } from "./StatusBadge";
import { TagRow } from "./TagPill";

export function EntityCard({
  entity,
  claimCount,
  sourceCount,
  relationshipCount,
  contradictionCount,
}: {
  entity: Entity;
  claimCount: number;
  sourceCount: number;
  relationshipCount: number;
  contradictionCount: number;
}) {
  return (
    <article className="card stack">
      <div className="card-header">
        <div>
          <Link className="card-title" to={`/entities/${entity.id}`}>
            {entity.name}
          </Link>
          <div className="small muted">
            {entity.aliases.length > 0 ? `Aliases: ${entity.aliases.join(", ")}` : "No aliases yet"}
          </div>
        </div>
        <div className="tag-row">
          <EntityTypeBadge type={entity.type} />
          <StatusBadge status={entity.status} />
        </div>
      </div>
      {entity.shortDescription ? <p className="muted small">{entity.shortDescription}</p> : null}
      <TagRow tags={entity.tags} />
      <div className="small muted">
        {claimCount} claims · {sourceCount} sources · {relationshipCount} relationships · {contradictionCount} open contradictions
      </div>
    </article>
  );
}

export function SourceCard({ source, claimCount }: { source: Source; claimCount: number }) {
  return (
    <article className="card stack">
      <div className="card-header">
        <div>
          <Link className="card-title" to={`/sources/${source.id}`}>
            {source.title}
          </Link>
          <div className="small muted">
            {prettyStatus(source.type)} {source.citationLabel ? `· ${source.citationLabel}` : ""}
          </div>
        </div>
        <StatusBadge status={source.status} />
      </div>
      {source.excerpt ? <p className="muted small">"{source.excerpt}"</p> : null}
      <TagRow tags={source.tags} />
      <div className="small muted">{claimCount} claims cite this source</div>
    </article>
  );
}

export function ClaimCard({ claim, entityName, sourceNames }: { claim: Claim; entityName?: string; sourceNames: string[] }) {
  return (
    <article className="card stack">
      <div className="card-header">
        <div>
          <Link className="card-title" to={`/claims/${claim.id}`}>
            {claim.title}
          </Link>
          <div className="small muted">{entityName ? `Subject: ${entityName}` : "No structured subject yet"}</div>
        </div>
        <StatusBadge status={claim.status} />
      </div>
      <p className="muted small">{claim.text}</p>
      {claim.exceptionText ? <div className="small">Exception: {claim.exceptionText}</div> : null}
      <TagRow tags={claim.tags} />
      <div className="small muted">{sourceNames.length > 0 ? `Sources: ${sourceNames.join(", ")}` : "This claim has no source yet."}</div>
    </article>
  );
}

export function ContradictionCard({
  contradiction,
  claimA,
  claimB,
}: {
  contradiction: Contradiction;
  claimA?: Claim;
  claimB?: Claim;
}) {
  return (
    <article className="card stack">
      <div className="card-header">
        <div>
          <div className="card-title">{contradiction.title}</div>
          <div className="small muted">
            {prettyStatus(contradiction.type)} · {prettyStatus(contradiction.severity)}
          </div>
        </div>
        <span className="badge">{prettyStatus(contradiction.status)}</span>
      </div>
      <div className="small">
        <strong>Claim A:</strong> {claimA?.title ?? "Record no longer found"}
      </div>
      <div className="small">
        <strong>Claim B:</strong> {claimB?.title ?? "No second claim linked"}
      </div>
      {contradiction.explanation ? <p className="muted small">{contradiction.explanation}</p> : null}
      {contradiction.resolutionNotes ? <p className="small">Resolution: {contradiction.resolutionNotes}</p> : null}
    </article>
  );
}

