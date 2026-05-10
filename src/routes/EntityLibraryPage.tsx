import Fuse from "fuse.js";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EntityCard } from "../components/Cards";
import { EmptyState } from "../components/EmptyState";
import { SearchBox } from "../components/SearchBox";
import { prettyStatus } from "../components/StatusBadge";
import { useArchive } from "../data/ArchiveContext";
import { createId, nowIso, parseList } from "../data/db";
import { canonStatuses, entityTypes, type Entity, type EntityType, type CanonStatus } from "../data/schema";

type EntityFormState = {
  id?: string;
  name: string;
  type: EntityType;
  aliases: string;
  shortDescription: string;
  longDescription: string;
  status: CanonStatus;
  tags: string;
  sortOrder: string;
};

const blankEntity: EntityFormState = {
  name: "",
  type: "character",
  aliases: "",
  shortDescription: "",
  longDescription: "",
  status: "canon",
  tags: "",
  sortOrder: "",
};

export function EntityLibraryPage() {
  const {
    currentWorld,
    worldEntities,
    worldClaims,
    worldSources,
    worldRelationships,
    worldContradictions,
    upsertEntity,
    deleteEntity,
  } = useArchive();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [form, setForm] = useState<EntityFormState>(blankEntity);
  const [pendingDelete, setPendingDelete] = useState<Entity | null>(null);

  const filtered = useMemo(() => {
    let records = worldEntities;
    if (query.trim()) {
      const fuse = new Fuse(records, { keys: ["name", "aliases", "shortDescription", "tags"], threshold: 0.34 });
      records = fuse.search(query).map((result) => result.item);
    }
    if (typeFilter) records = records.filter((entity) => entity.type === typeFilter);
    if (statusFilter) records = records.filter((entity) => entity.status === statusFilter);
    if (tagFilter) records = records.filter((entity) => entity.tags.includes(tagFilter));
    return records;
  }, [worldEntities, query, typeFilter, statusFilter, tagFilter]);

  const allTags = [...new Set(worldEntities.flatMap((entity) => entity.tags))].sort();

  if (!currentWorld) {
    return <EmptyState title="No world open">Choose a world before adding entities.</EmptyState>;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!currentWorld || !form.name.trim()) return;
    const now = nowIso();
    const entity: Entity = {
      id: form.id ?? createId("entity"),
      worldId: currentWorld.id,
      name: form.name.trim(),
      type: form.type,
      aliases: parseList(form.aliases),
      shortDescription: form.shortDescription.trim() || undefined,
      longDescription: form.longDescription.trim() || undefined,
      status: form.status,
      tags: parseList(form.tags),
      sortOrder: form.sortOrder.trim() ? Number(form.sortOrder) : undefined,
      createdAt: worldEntities.find((item) => item.id === form.id)?.createdAt ?? now,
      updatedAt: now,
    };
    await upsertEntity(entity);
    setForm(blankEntity);
  }

  function editEntity(entity: Entity) {
    setForm({
      id: entity.id,
      name: entity.name,
      type: entity.type,
      aliases: entity.aliases.join(", "),
      shortDescription: entity.shortDescription ?? "",
      longDescription: entity.longDescription ?? "",
      status: entity.status,
      tags: entity.tags.join(", "),
      sortOrder: entity.sortOrder?.toString() ?? "",
    });
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1>Entities</h1>
          <p className="lede">Characters, places, rules, motifs, terms, and other anchors for canon.</p>
        </div>
      </div>

      <section className="panel">
        <h2 className="section-title">{form.id ? "Edit Entity" : "Add Entity"}</h2>
        <form className="form" onSubmit={(event) => void handleSubmit(event)}>
          <div className="form-grid">
            <label className="field">
              <span>Name</span>
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Mara" />
            </label>
            <label className="field">
              <span>Type</span>
              <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as EntityType })}>
                {entityTypes.map((type) => <option key={type} value={type}>{prettyStatus(type)}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Aliases</span>
              <input value={form.aliases} onChange={(event) => setForm({ ...form, aliases: event.target.value })} placeholder="Mar, The Orchard Girl" />
            </label>
            <label className="field">
              <span>Status</span>
              <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as CanonStatus })}>
                {canonStatuses.map((status) => <option key={status} value={status}>{prettyStatus(status)}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Tags</span>
              <input value={form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} placeholder="moon-law, protagonist" />
            </label>
            <label className="field">
              <span>Timeline Order</span>
              <input value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: event.target.value })} type="number" placeholder="1" />
            </label>
          </div>
          <label className="field">
            <span>Short Description</span>
            <input value={form.shortDescription} onChange={(event) => setForm({ ...form, shortDescription: event.target.value })} />
          </label>
          <label className="field">
            <span>Notes</span>
            <textarea value={form.longDescription} onChange={(event) => setForm({ ...form, longDescription: event.target.value })} />
          </label>
          <div className="actions-row">
            <button className="button primary" type="submit" disabled={!form.name.trim()}>
              <Plus size={17} /> {form.id ? "Save Entity" : "Add Entity"}
            </button>
            {form.id ? <button className="button ghost" type="button" onClick={() => setForm(blankEntity)}>Cancel</button> : null}
          </div>
        </form>
      </section>

      <section className="panel stack">
        <div className="filter-row">
          <SearchBox value={query} onChange={setQuery} placeholder="Search entities" />
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
            <option value="">All types</option>
            {entityTypes.map((type) => <option key={type} value={type}>{prettyStatus(type)}</option>)}
          </select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">All statuses</option>
            {canonStatuses.map((status) => <option key={status} value={status}>{prettyStatus(status)}</option>)}
          </select>
          <select value={tagFilter} onChange={(event) => setTagFilter(event.target.value)}>
            <option value="">All tags</option>
            {allTags.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
          </select>
        </div>
        {filtered.length === 0 ? (
          <EmptyState title="No entities found">Try a different search, or add a new entity above.</EmptyState>
        ) : (
          <div className="grid two">
            {filtered.map((entity) => {
              const claimCount = worldClaims.filter((claim) => claim.linkedEntityIds.includes(entity.id) || claim.subjectEntityId === entity.id).length;
              const sourceCount = worldSources.filter((source) => source.linkedEntityIds.includes(entity.id)).length;
              const relationshipCount = worldRelationships.filter((relationship) => relationship.fromEntityId === entity.id || relationship.toEntityId === entity.id).length;
              const claimIds = new Set(worldClaims.filter((claim) => claim.linkedEntityIds.includes(entity.id) || claim.subjectEntityId === entity.id).map((claim) => claim.id));
              const contradictionCount = worldContradictions.filter((item) => item.status === "open" && (claimIds.has(item.claimAId) || (item.claimBId && claimIds.has(item.claimBId)))).length;
              return (
                <div className="stack" key={entity.id}>
                  <EntityCard
                    entity={entity}
                    claimCount={claimCount}
                    sourceCount={sourceCount}
                    relationshipCount={relationshipCount}
                    contradictionCount={contradictionCount}
                  />
                  <div className="actions-row">
                    <button className="button" type="button" onClick={() => editEntity(entity)}><Edit3 size={16} /> Edit</button>
                    <button className="icon-button" type="button" aria-label={`Delete ${entity.name}`} onClick={() => setPendingDelete(entity)}><Trash2 size={16} /></button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Entity?"
        body={`Remove ${pendingDelete?.name ?? "this entity"} from this browser archive? Linked claims will keep their text.`}
        confirmLabel="Delete Entity"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) void deleteEntity(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

