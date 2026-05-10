import Fuse from "fuse.js";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { ClaimCard } from "../components/Cards";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EmptyState } from "../components/EmptyState";
import { SearchBox } from "../components/SearchBox";
import { prettyStatus } from "../components/StatusBadge";
import { useArchive } from "../data/ArchiveContext";
import { createId, nowIso, parseList } from "../data/db";
import {
  canonStatuses,
  confidenceLevels,
  polarities,
  type CanonStatus,
  type Claim,
  type Confidence,
  type Polarity,
} from "../data/schema";
import { entityName, sourceNames } from "./routeHelpers";

type ClaimFormState = {
  id?: string;
  title: string;
  text: string;
  status: CanonStatus;
  confidence: Confidence;
  subjectEntityId: string;
  predicateId: string;
  objectEntityId: string;
  valueText: string;
  polarity: Polarity;
  scopeNote: string;
  exceptionText: string;
  timeScope: string;
  locationScopeEntityId: string;
  sourceIds: string[];
  linkedEntityIds: string[];
  tags: string;
};

export const blankClaim: ClaimFormState = {
  title: "",
  text: "",
  status: "canon",
  confidence: "medium",
  subjectEntityId: "",
  predicateId: "",
  objectEntityId: "",
  valueText: "",
  polarity: "affirmed",
  scopeNote: "",
  exceptionText: "",
  timeScope: "",
  locationScopeEntityId: "",
  sourceIds: [],
  linkedEntityIds: [],
  tags: "",
};

export function ClaimLibraryPage() {
  const {
    currentWorld,
    worldClaims,
    worldEntities,
    worldSources,
    worldPredicates,
    upsertClaim,
    deleteClaim,
  } = useArchive();
  const [form, setForm] = useState<ClaimFormState>(blankClaim);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Claim | null>(null);

  const allTags = [...new Set(worldClaims.flatMap((claim) => claim.tags))].sort();
  const filtered = useMemo(() => {
    let records = worldClaims;
    if (query.trim()) {
      const fuse = new Fuse(records, { keys: ["title", "text", "valueText", "exceptionText", "tags"], threshold: 0.34 });
      records = fuse.search(query).map((result) => result.item);
    }
    if (statusFilter) records = records.filter((claim) => claim.status === statusFilter);
    if (tagFilter) records = records.filter((claim) => claim.tags.includes(tagFilter));
    return records;
  }, [worldClaims, query, statusFilter, tagFilter]);

  if (!currentWorld) return <EmptyState title="No world open">Choose a world before adding claims.</EmptyState>;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!currentWorld || !form.title.trim() || !form.text.trim()) return;
    const now = nowIso();
    const existing = worldClaims.find((claim) => claim.id === form.id);
    const linkedEntityIds = [...new Set([...form.linkedEntityIds, form.subjectEntityId, form.objectEntityId, form.locationScopeEntityId].filter(Boolean))];
    const claim: Claim = {
      id: form.id ?? createId("claim"),
      worldId: currentWorld.id,
      title: form.title.trim(),
      text: form.text.trim(),
      status: form.status,
      confidence: form.confidence,
      subjectEntityId: form.subjectEntityId || undefined,
      predicateId: form.predicateId || undefined,
      objectEntityId: form.objectEntityId || undefined,
      valueText: form.valueText.trim() || undefined,
      polarity: form.polarity,
      scopeNote: form.scopeNote.trim() || undefined,
      exceptionText: form.exceptionText.trim() || undefined,
      timeScope: form.timeScope.trim() || undefined,
      locationScopeEntityId: form.locationScopeEntityId || undefined,
      sourceIds: form.sourceIds,
      linkedEntityIds,
      tags: parseList(form.tags),
      supersedesClaimIds: existing?.supersedesClaimIds ?? [],
      supersededByClaimIds: existing?.supersededByClaimIds ?? [],
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    await upsertClaim(claim);
    setForm(blankClaim);
  }

  function editClaim(claim: Claim) {
    setForm({
      id: claim.id,
      title: claim.title,
      text: claim.text,
      status: claim.status,
      confidence: claim.confidence,
      subjectEntityId: claim.subjectEntityId ?? "",
      predicateId: claim.predicateId ?? "",
      objectEntityId: claim.objectEntityId ?? "",
      valueText: claim.valueText ?? "",
      polarity: claim.polarity,
      scopeNote: claim.scopeNote ?? "",
      exceptionText: claim.exceptionText ?? "",
      timeScope: claim.timeScope ?? "",
      locationScopeEntityId: claim.locationScopeEntityId ?? "",
      sourceIds: claim.sourceIds,
      linkedEntityIds: claim.linkedEntityIds,
      tags: claim.tags.join(", "),
    });
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1>Claims</h1>
          <p className="lede">Source-linked statements about what is true, tentative, variant, or changing.</p>
        </div>
      </div>

      <section className="panel">
        <h2 className="section-title">{form.id ? "Edit Claim" : "Add Claim"}</h2>
        <ClaimForm
          form={form}
          setForm={setForm}
          onSubmit={(event) => void handleSubmit(event)}
          entities={worldEntities}
          sources={worldSources}
          predicates={worldPredicates}
          submitLabel={form.id ? "Save Claim" : "Add Claim"}
          onCancel={form.id ? () => setForm(blankClaim) : undefined}
        />
      </section>

      <section className="panel stack">
        <div className="filter-row">
          <SearchBox value={query} onChange={setQuery} placeholder="Search claims" />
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
          <EmptyState title="No claims found">Add a claim above, then link it to sources and entities.</EmptyState>
        ) : (
          <div className="grid two">
            {filtered.map((claim) => (
              <div className="stack" key={claim.id}>
                <ClaimCard claim={claim} entityName={entityName(worldEntities, claim.subjectEntityId)} sourceNames={sourceNames(worldSources, claim.sourceIds)} />
                <div className="actions-row">
                  <button className="button" type="button" onClick={() => editClaim(claim)}><Edit3 size={16} /> Edit</button>
                  <button className="icon-button" type="button" aria-label={`Delete ${claim.title}`} onClick={() => setPendingDelete(claim)}><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Claim?"
        body={`Remove ${pendingDelete?.title ?? "this claim"} from this browser archive?`}
        confirmLabel="Delete Claim"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) void deleteClaim(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

export function ClaimForm({
  form,
  setForm,
  onSubmit,
  entities,
  sources,
  predicates,
  submitLabel,
  onCancel,
}: {
  form: ClaimFormState;
  setForm: (form: ClaimFormState) => void;
  onSubmit: (event: FormEvent) => void;
  entities: Array<{ id: string; name: string }>;
  sources: Array<{ id: string; title: string }>;
  predicates: Array<{ id: string; label: string }>;
  submitLabel: string;
  onCancel?: () => void;
}) {
  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="form-grid">
        <label className="field">
          <span>Title</span>
          <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Mara cannot cross running water" />
        </label>
        <label className="field">
          <span>Status</span>
          <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as CanonStatus })}>
            {canonStatuses.map((status) => <option key={status} value={status}>{prettyStatus(status)}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Confidence</span>
          <select value={form.confidence} onChange={(event) => setForm({ ...form, confidence: event.target.value as Confidence })}>
            {confidenceLevels.map((confidence) => <option key={confidence} value={confidence}>{prettyStatus(confidence)}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Polarity</span>
          <select value={form.polarity} onChange={(event) => setForm({ ...form, polarity: event.target.value as Polarity })}>
            {polarities.map((polarity) => <option key={polarity} value={polarity}>{prettyStatus(polarity)}</option>)}
          </select>
        </label>
      </div>
      <label className="field">
        <span>Claim Text</span>
        <textarea value={form.text} onChange={(event) => setForm({ ...form, text: event.target.value })} />
      </label>
      <div className="form-grid">
        <label className="field">
          <span>Subject</span>
          <select value={form.subjectEntityId} onChange={(event) => setForm({ ...form, subjectEntityId: event.target.value })}>
            <option value="">No structured subject</option>
            {entities.map((entity) => <option key={entity.id} value={entity.id}>{entity.name}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Predicate</span>
          <select value={form.predicateId} onChange={(event) => setForm({ ...form, predicateId: event.target.value })}>
            <option value="">No predicate</option>
            {predicates.map((predicate) => <option key={predicate.id} value={predicate.id}>{predicate.label}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Object Entity</span>
          <select value={form.objectEntityId} onChange={(event) => setForm({ ...form, objectEntityId: event.target.value })}>
            <option value="">No object entity</option>
            {entities.map((entity) => <option key={entity.id} value={entity.id}>{entity.name}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Value Text</span>
          <input value={form.valueText} onChange={(event) => setForm({ ...form, valueText: event.target.value })} placeholder="cross running water after moonrise" />
        </label>
      </div>
      <div className="form-grid">
        <label className="field">
          <span>Sources</span>
          <select multiple value={form.sourceIds} onChange={(event) => setForm({ ...form, sourceIds: Array.from(event.target.selectedOptions).map((option) => option.value) })}>
            {sources.map((source) => <option key={source.id} value={source.id}>{source.title}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Linked Entities</span>
          <select multiple value={form.linkedEntityIds} onChange={(event) => setForm({ ...form, linkedEntityIds: Array.from(event.target.selectedOptions).map((option) => option.value) })}>
            {entities.map((entity) => <option key={entity.id} value={entity.id}>{entity.name}</option>)}
          </select>
        </label>
      </div>
      <div className="form-grid">
        <label className="field">
          <span>Scope</span>
          <input value={form.scopeNote} onChange={(event) => setForm({ ...form, scopeNote: event.target.value })} />
        </label>
        <label className="field">
          <span>Time Scope</span>
          <input value={form.timeScope} onChange={(event) => setForm({ ...form, timeScope: event.target.value })} />
        </label>
        <label className="field">
          <span>Location Scope</span>
          <select value={form.locationScopeEntityId} onChange={(event) => setForm({ ...form, locationScopeEntityId: event.target.value })}>
            <option value="">No location scope</option>
            {entities.map((entity) => <option key={entity.id} value={entity.id}>{entity.name}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Tags</span>
          <input value={form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} placeholder="moon-law, river" />
        </label>
      </div>
      <label className="field">
        <span>Exception</span>
        <textarea value={form.exceptionText} onChange={(event) => setForm({ ...form, exceptionText: event.target.value })} />
      </label>
      <div className="actions-row">
        <button className="button primary" type="submit" disabled={!form.title.trim() || !form.text.trim()}>
          <Plus size={17} /> {submitLabel}
        </button>
        {onCancel ? <button className="button ghost" type="button" onClick={onCancel}>Cancel</button> : null}
      </div>
    </form>
  );
}

