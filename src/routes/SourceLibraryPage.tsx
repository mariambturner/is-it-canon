import Fuse from "fuse.js";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SourceCard } from "../components/Cards";
import { EmptyState } from "../components/EmptyState";
import { SearchBox } from "../components/SearchBox";
import { prettyStatus } from "../components/StatusBadge";
import { useArchive } from "../data/ArchiveContext";
import { createId, nowIso, parseList } from "../data/db";
import { canonStatuses, sourceTypes, type CanonStatus, type Source, type SourceType } from "../data/schema";

type SourceFormState = {
  id?: string;
  title: string;
  type: SourceType;
  status: CanonStatus;
  citationLabel: string;
  dateInWorld: string;
  realDate: string;
  excerpt: string;
  notes: string;
  linkedEntityIds: string[];
  tags: string;
};

const blankSource: SourceFormState = {
  title: "",
  type: "chapter",
  status: "draft",
  citationLabel: "",
  dateInWorld: "",
  realDate: "",
  excerpt: "",
  notes: "",
  linkedEntityIds: [],
  tags: "",
};

export function SourceLibraryPage() {
  const { currentWorld, worldSources, worldEntities, worldClaims, upsertSource, deleteSource } = useArchive();
  const [form, setForm] = useState<SourceFormState>(blankSource);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Source | null>(null);

  const filtered = useMemo(() => {
    let records = worldSources;
    if (query.trim()) {
      const fuse = new Fuse(records, { keys: ["title", "excerpt", "notes", "citationLabel", "tags"], threshold: 0.34 });
      records = fuse.search(query).map((result) => result.item);
    }
    if (typeFilter) records = records.filter((source) => source.type === typeFilter);
    if (statusFilter) records = records.filter((source) => source.status === statusFilter);
    return records;
  }, [worldSources, query, typeFilter, statusFilter]);

  if (!currentWorld) return <EmptyState title="No world open">Choose a world before adding sources.</EmptyState>;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!currentWorld || !form.title.trim()) return;
    const now = nowIso();
    const existing = worldSources.find((source) => source.id === form.id);
    const source: Source = {
      id: form.id ?? createId("source"),
      worldId: currentWorld.id,
      title: form.title.trim(),
      type: form.type,
      status: form.status,
      citationLabel: form.citationLabel.trim() || undefined,
      dateInWorld: form.dateInWorld.trim() || undefined,
      realDate: form.realDate.trim() || undefined,
      excerpt: form.excerpt.trim() || undefined,
      notes: form.notes.trim() || undefined,
      linkedEntityIds: form.linkedEntityIds,
      tags: parseList(form.tags),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    await upsertSource(source);
    setForm(blankSource);
  }

  function editSource(source: Source) {
    setForm({
      id: source.id,
      title: source.title,
      type: source.type,
      status: source.status,
      citationLabel: source.citationLabel ?? "",
      dateInWorld: source.dateInWorld ?? "",
      realDate: source.realDate ?? "",
      excerpt: source.excerpt ?? "",
      notes: source.notes ?? "",
      linkedEntityIds: source.linkedEntityIds,
      tags: source.tags.join(", "),
    });
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1>Sources</h1>
          <p className="lede">Chapters, scenes, notes, sessions, and illustrations where details first appear.</p>
        </div>
      </div>

      <section className="panel">
        <h2 className="section-title">{form.id ? "Edit Source" : "Add Source"}</h2>
        <form className="form" onSubmit={(event) => void handleSubmit(event)}>
          <div className="form-grid">
            <label className="field">
              <span>Title</span>
              <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Chapter 3 - The River Under Glass" />
            </label>
            <label className="field">
              <span>Type</span>
              <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as SourceType })}>
                {sourceTypes.map((type) => <option key={type} value={type}>{prettyStatus(type)}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Status</span>
              <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as CanonStatus })}>
                {canonStatuses.map((status) => <option key={status} value={status}>{prettyStatus(status)}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Citation Label</span>
              <input value={form.citationLabel} onChange={(event) => setForm({ ...form, citationLabel: event.target.value })} placeholder="Ch. 3, scene 2" />
            </label>
            <label className="field">
              <span>Date In World</span>
              <input value={form.dateInWorld} onChange={(event) => setForm({ ...form, dateInWorld: event.target.value })} />
            </label>
            <label className="field">
              <span>Real Date</span>
              <input value={form.realDate} onChange={(event) => setForm({ ...form, realDate: event.target.value })} type="date" />
            </label>
          </div>
          <label className="field">
            <span>Linked Entities</span>
            <select multiple value={form.linkedEntityIds} onChange={(event) => setForm({ ...form, linkedEntityIds: Array.from(event.target.selectedOptions).map((option) => option.value) })}>
              {worldEntities.map((entity) => <option key={entity.id} value={entity.id}>{entity.name}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Excerpt</span>
            <textarea value={form.excerpt} onChange={(event) => setForm({ ...form, excerpt: event.target.value })} />
          </label>
          <label className="field">
            <span>Notes</span>
            <textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
          </label>
          <label className="field">
            <span>Tags</span>
            <input value={form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} placeholder="river, moon-law" />
          </label>
          <div className="actions-row">
            <button className="button primary" type="submit" disabled={!form.title.trim()}><Plus size={17} /> {form.id ? "Save Source" : "Add Source"}</button>
            {form.id ? <button className="button ghost" type="button" onClick={() => setForm(blankSource)}>Cancel</button> : null}
          </div>
        </form>
      </section>

      <section className="panel stack">
        <div className="filter-row">
          <SearchBox value={query} onChange={setQuery} placeholder="Search sources" />
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
            <option value="">All types</option>
            {sourceTypes.map((type) => <option key={type} value={type}>{prettyStatus(type)}</option>)}
          </select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">All statuses</option>
            {canonStatuses.map((status) => <option key={status} value={status}>{prettyStatus(status)}</option>)}
          </select>
        </div>
        {filtered.length === 0 ? (
          <EmptyState title="No sources found">Add a scene, chapter, note, session, or illustration above.</EmptyState>
        ) : (
          <div className="grid two">
            {filtered.map((source) => (
              <div className="stack" key={source.id}>
                <SourceCard source={source} claimCount={worldClaims.filter((claim) => claim.sourceIds.includes(source.id)).length} />
                <div className="actions-row">
                  <button className="button" type="button" onClick={() => editSource(source)}><Edit3 size={16} /> Edit</button>
                  <button className="icon-button" type="button" aria-label={`Delete ${source.title}`} onClick={() => setPendingDelete(source)}><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Source?"
        body={`Remove ${pendingDelete?.title ?? "this source"} from this browser archive? Claims will keep their text.`}
        confirmLabel="Delete Source"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) void deleteSource(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

