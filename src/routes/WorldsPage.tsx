import { Archive, Download, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EmptyState } from "../components/EmptyState";
import { TagRow } from "../components/TagPill";
import { useArchive } from "../data/ArchiveContext";
import { parseList } from "../data/db";
import { downloadJson } from "./routeHelpers";

export function WorldsPage() {
  const { data, createWorld, deleteWorld, exportWorld, seedDemo, setCurrentWorldId } = useArchive();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [genre, setGenre] = useState("");
  const [logline, setLogline] = useState("");
  const [tags, setTags] = useState("");
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const counts = useMemo(() => {
    return new Map(
      data.worlds.map((world) => [
        world.id,
        {
          entities: data.entities.filter((item) => item.worldId === world.id).length,
          claims: data.claims.filter((item) => item.worldId === world.id).length,
          open: data.contradictions.filter((item) => item.worldId === world.id && item.status === "open").length,
        },
      ]),
    );
  }, [data]);

  async function handleCreate() {
    if (!name.trim()) return;
    const world = await createWorld({ name, genre, logline, tags: parseList(tags) });
    setName("");
    setGenre("");
    setLogline("");
    setTags("");
    navigate(`/worlds/${world.id}`);
  }

  async function handleExport(worldId: string) {
    const worldExport = await exportWorld(worldId);
    downloadJson(`${worldExport.world.slug || "world"}-canon-export.json`, worldExport);
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1>Worlds</h1>
          <p className="lede">Every archive starts with a fictional world and the little truths inside it.</p>
        </div>
        <button className="button" type="button" onClick={seedDemo}>
          <Archive size={17} /> Reset Demo World
        </button>
      </div>

      <section className="panel">
        <h2 className="section-title">Create World</h2>
        <div className="form-grid">
          <label className="field">
            <span>Name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="The Hollow Library" />
          </label>
          <label className="field">
            <span>Genre</span>
            <input value={genre} onChange={(event) => setGenre(event.target.value)} placeholder="Surreal fantasy" />
          </label>
          <label className="field">
            <span>Logline</span>
            <input value={logline} onChange={(event) => setLogline(event.target.value)} placeholder="A city of birds, mirrors, and wrong moons." />
          </label>
          <label className="field">
            <span>Tags</span>
            <input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="fantasy, draft-one" />
          </label>
        </div>
        <div style={{ marginTop: 12 }}>
          <button className="button primary" type="button" onClick={handleCreate} disabled={!name.trim()}>
            <Plus size={17} /> Create World
          </button>
        </div>
      </section>

      {data.worlds.length === 0 ? (
        <EmptyState
          title="No worlds yet"
          action={
            <button className="button primary" type="button" onClick={seedDemo}>
              Open Demo World
            </button>
          }
        >
          Create a world, open the demo, or import a backup from Settings.
        </EmptyState>
      ) : (
        <div className="grid two">
          {data.worlds.map((world) => {
            const worldCounts = counts.get(world.id);
            return (
              <article className="card stack" key={world.id}>
                <div className="card-header">
                  <div>
                    <Link className="card-title" to={`/worlds/${world.id}`} onClick={() => setCurrentWorldId(world.id)}>
                      {world.name}
                    </Link>
                    <div className="small muted">{world.genre || "No genre yet"}</div>
                  </div>
                  {world.archived ? <span className="badge">Archived</span> : null}
                </div>
                {world.logline ? <p className="muted small">{world.logline}</p> : null}
                <TagRow tags={world.tags} />
                <div className="small muted">
                  {worldCounts?.entities ?? 0} entities · {worldCounts?.claims ?? 0} claims · {worldCounts?.open ?? 0} open contradictions
                </div>
                <div className="actions-row">
                  <Link className="button primary" to={`/worlds/${world.id}`} onClick={() => setCurrentWorldId(world.id)}>
                    Open
                  </Link>
                  <button className="button" type="button" onClick={() => void handleExport(world.id)}>
                    <Download size={16} /> Export
                  </button>
                  <button className="icon-button" type="button" aria-label={`Delete ${world.name}`} onClick={() => setPendingDelete(world.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete World?"
        body="This removes the world and every record inside it from this browser."
        confirmLabel="Delete World"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) void deleteWorld(pendingDelete);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

