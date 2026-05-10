import { AlertTriangle, BookOpen, Plus, ScrollText, Sparkles, Users } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { StatusBadge } from "../components/StatusBadge";
import { TagRow } from "../components/TagPill";
import { useArchive } from "../data/ArchiveContext";

export function WorldHomePage() {
  const {
    currentWorld,
    setCurrentWorldId,
    worldEntities,
    worldSources,
    worldClaims,
    worldContradictions,
    worldCanonChecks,
  } = useArchive();
  const params = useParams();

  useEffect(() => {
    if (params.worldId) setCurrentWorldId(params.worldId);
  }, [params.worldId, setCurrentWorldId]);

  if (!currentWorld) {
    return (
      <EmptyState title="No world open" action={<Link className="button primary" to="/worlds">Choose a World</Link>}>
        The archive needs a world before it can collect truths.
      </EmptyState>
    );
  }

  const openContradictions = worldContradictions.filter((item) => item.status === "open");
  const recentClaims = worldClaims.slice(0, 5);
  const typeCounts = worldEntities.reduce<Record<string, number>>((acc, entity) => {
    acc[entity.type] = (acc[entity.type] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1>{currentWorld.name}</h1>
          <p className="lede">{currentWorld.logline || currentWorld.description || "A world with truths waiting to be sorted."}</p>
          <TagRow tags={currentWorld.tags} />
        </div>
        <div className="actions-row">
          <Link className="button primary" to="/canon-check"><Sparkles size={17} /> Run Canon Check</Link>
          <Link className="button" to="/entities"><Plus size={17} /> Add Entity</Link>
          <Link className="button" to="/claims"><Plus size={17} /> Add Claim</Link>
          <Link className="button" to="/sources"><Plus size={17} /> Add Source</Link>
        </div>
      </div>

      <div className="stat-grid">
        <Stat icon={<Users size={18} />} label="Entities" value={worldEntities.length} />
        <Stat icon={<ScrollText size={18} />} label="Canon claims" value={worldClaims.filter((claim) => claim.status === "canon").length} />
        <Stat icon={<BookOpen size={18} />} label="Sources" value={worldSources.length} />
        <Stat icon={<AlertTriangle size={18} />} label="Open contradictions" value={openContradictions.length} />
      </div>

      <div className="split-layout section">
        <section className="panel stack">
          <h2>Recent Claims</h2>
          {recentClaims.length === 0 ? (
            <EmptyState title="No claims yet">Add the first source-linked truth for this world.</EmptyState>
          ) : (
            recentClaims.map((claim) => (
              <article className="card" key={claim.id}>
                <div className="card-header">
                  <Link className="card-title" to={`/claims/${claim.id}`}>{claim.title}</Link>
                  <StatusBadge status={claim.status} />
                </div>
                <p className="small muted">{claim.text}</p>
              </article>
            ))
          )}
        </section>

        <aside className="stack">
          <section className="panel stack">
            <h2>Open Review</h2>
            {openContradictions.length === 0 ? (
              <p className="muted">This detail is not contradicted by canon.</p>
            ) : (
              openContradictions.slice(0, 4).map((item) => (
                <Link className="card" key={item.id} to="/contradictions">
                  <strong>{item.title}</strong>
                  <div className="small muted">{item.explanation}</div>
                </Link>
              ))
            )}
          </section>
          <section className="panel stack">
            <h2>Entity Types</h2>
            {Object.keys(typeCounts).length === 0 ? (
              <p className="muted">No entities yet.</p>
            ) : (
              Object.entries(typeCounts).map(([type, count]) => (
                <div className="card-header" key={type}>
                  <span>{type}</span>
                  <strong>{count}</strong>
                </div>
              ))
            )}
          </section>
          <section className="panel stack">
            <h2>Checks</h2>
            <p className="muted">{worldCanonChecks.length} saved canon checks.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="stat">
      <div>{icon}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

