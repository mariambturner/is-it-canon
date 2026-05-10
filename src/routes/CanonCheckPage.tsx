import { CheckCircle2, Plus, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { ClaimCard, ContradictionCard } from "../components/Cards";
import { EmptyState } from "../components/EmptyState";
import { prettyStatus } from "../components/StatusBadge";
import { useArchive } from "../data/ArchiveContext";
import { createId, nowIso, parseList } from "../data/db";
import { canonCheckVerdicts, type CanonCheck, type CanonCheckVerdict, type Claim, type Contradiction, type Polarity } from "../data/schema";
import { detectPotentialContradictions } from "../features/canonCheck/detectContradictions";
import { scoreRelevantClaims } from "../features/canonCheck/scoreRelevantClaims";
import { entityName, sourceNames } from "./routeHelpers";

export function CanonCheckPage() {
  const {
    currentWorld,
    worldClaims,
    worldEntities,
    worldSources,
    worldPredicates,
    worldRelationships,
    worldContradictions,
    upsertClaim,
    upsertCanonCheck,
    upsertContradiction,
  } = useArchive();
  const [inputText, setInputText] = useState("Mara flees across Riverglass alone beneath the full moon.");
  const [selectedEntityIds, setSelectedEntityIds] = useState<string[]>([]);
  const [selectedTagsText, setSelectedTagsText] = useState("moon-law");
  const [title, setTitle] = useState("");
  const [subjectEntityId, setSubjectEntityId] = useState("");
  const [predicateId, setPredicateId] = useState("");
  const [valueText, setValueText] = useState("");
  const [polarity, setPolarity] = useState<Polarity>("affirmed");
  const [exceptionText, setExceptionText] = useState("");
  const [verdict, setVerdict] = useState<CanonCheckVerdict>("needs_review");
  const [reviewerNotes, setReviewerNotes] = useState("");
  const [createClaim, setCreateClaim] = useState(true);
  const [savedMessage, setSavedMessage] = useState("");

  const selectedTags = parseList(selectedTagsText);

  const rankedClaims = useMemo(() => {
    return scoreRelevantClaims({
      claims: worldClaims,
      selectedEntityIds,
      inputText,
      allEntities: worldEntities,
      relationships: worldRelationships,
      selectedTags,
      limit: 20,
    });
  }, [worldClaims, selectedEntityIds, inputText, worldEntities, worldRelationships, selectedTagsText]);

  const draftClaim = useMemo<Claim | null>(() => {
    if (!currentWorld || !title.trim() || !inputText.trim()) return null;
    const now = nowIso();
    const linkedEntityIds = [...new Set([...selectedEntityIds, subjectEntityId].filter(Boolean))];
    return {
      id: createId("claim"),
      worldId: currentWorld.id,
      title: title.trim(),
      text: inputText.trim(),
      status: verdict === "variant" ? "variant" : verdict === "retcon" ? "draft" : "canon",
      confidence: "medium",
      subjectEntityId: subjectEntityId || undefined,
      predicateId: predicateId || undefined,
      valueText: valueText.trim() || undefined,
      polarity,
      exceptionText: exceptionText.trim() || undefined,
      sourceIds: [],
      linkedEntityIds,
      tags: selectedTags,
      supersedesClaimIds: [],
      supersededByClaimIds: [],
      createdAt: now,
      updatedAt: now,
    };
  }, [currentWorld, title, inputText, selectedEntityIds, subjectEntityId, predicateId, valueText, polarity, exceptionText, selectedTagsText, verdict]);

  const candidates = useMemo(() => {
    if (!draftClaim) return [];
    return detectPotentialContradictions({
      newClaim: draftClaim,
      existingClaims: worldClaims,
      predicates: worldPredicates,
    });
  }, [draftClaim, worldClaims, worldPredicates]);

  const nearbyEntities = useMemo(() => {
    const selected = new Set(selectedEntityIds);
    const relatedIds = new Set<string>();
    for (const relationship of worldRelationships) {
      if (selected.has(relationship.fromEntityId)) relatedIds.add(relationship.toEntityId);
      if (selected.has(relationship.toEntityId)) relatedIds.add(relationship.fromEntityId);
    }
    return worldEntities.filter((entity) => relatedIds.has(entity.id));
  }, [worldEntities, worldRelationships, selectedEntityIds]);

  if (!currentWorld) {
    return <EmptyState title="No world open">Choose a world before running a canon check.</EmptyState>;
  }

  async function handleSave() {
    if (!currentWorld || !inputText.trim()) return;
    const now = nowIso();
    const claimToCreate = createClaim && draftClaim ? { ...draftClaim, id: createId("claim"), createdAt: now, updatedAt: now } : undefined;
    const contradictionRecords: Contradiction[] = candidates.map((candidate) => ({
      id: createId("contradiction"),
      worldId: currentWorld.id,
      title: `${entityName(worldEntities, draftClaim?.subjectEntityId) ?? "New detail"} may conflict`,
      claimAId: candidate.claimAId,
      claimBId: claimToCreate?.id,
      type: candidate.type,
      severity: candidate.severity,
      status: "open",
      explanation: candidate.reason,
      createdAt: now,
      updatedAt: now,
    }));
    const check: CanonCheck = {
      id: createId("check"),
      worldId: currentWorld.id,
      title: title.trim() || inputText.trim().slice(0, 64),
      inputText: inputText.trim(),
      selectedEntityIds,
      suggestedClaimIds: rankedClaims.map((ranked) => ranked.claim.id),
      potentialContradictionIds: contradictionRecords.map((record) => record.id),
      verdict,
      reviewerNotes: reviewerNotes.trim() || undefined,
      createdClaimIds: claimToCreate ? [claimToCreate.id] : [],
      tags: selectedTags,
      createdAt: now,
      updatedAt: now,
    };

    if (claimToCreate) await upsertClaim(claimToCreate);
    for (const contradiction of contradictionRecords) {
      await upsertContradiction({ ...contradiction, canonCheckId: check.id });
    }
    await upsertCanonCheck(check);
    setSavedMessage("Canon check saved. The archive will remember this review.");
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1>Canon Check</h1>
          <p className="lede">Ask the archive what older truths may matter before you add a new detail.</p>
        </div>
      </div>

      <div className="split-layout">
        <section className="panel stack">
          <h2>1. New Detail</h2>
          <label className="field">
            <span>What are you trying to add?</span>
            <textarea value={inputText} onChange={(event) => setInputText(event.target.value)} />
          </label>

          <h2>2. Involved Entities</h2>
          <label className="field">
            <span>Select entities</span>
            <select multiple value={selectedEntityIds} onChange={(event) => setSelectedEntityIds(Array.from(event.target.selectedOptions).map((option) => option.value))}>
              {worldEntities.map((entity) => <option key={entity.id} value={entity.id}>{entity.name}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Tags</span>
            <input value={selectedTagsText} onChange={(event) => setSelectedTagsText(event.target.value)} />
          </label>

          <h2>3. Optional Structured Claim</h2>
          <div className="form-grid">
            <label className="field">
              <span>Claim Title</span>
              <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Mara crosses Riverglass alone" />
            </label>
            <label className="field">
              <span>Subject</span>
              <select value={subjectEntityId} onChange={(event) => setSubjectEntityId(event.target.value)}>
                <option value="">No subject</option>
                {worldEntities.map((entity) => <option key={entity.id} value={entity.id}>{entity.name}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Predicate</span>
              <select value={predicateId} onChange={(event) => setPredicateId(event.target.value)}>
                <option value="">No predicate</option>
                {worldPredicates.map((predicate) => <option key={predicate.id} value={predicate.id}>{predicate.label}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Value</span>
              <input value={valueText} onChange={(event) => setValueText(event.target.value)} placeholder="cross running water after moonrise" />
            </label>
            <label className="field">
              <span>Polarity</span>
              <select value={polarity} onChange={(event) => setPolarity(event.target.value as Polarity)}>
                <option value="affirmed">Affirmed</option>
                <option value="denied">Denied</option>
                <option value="uncertain">Uncertain</option>
              </select>
            </label>
            <label className="field">
              <span>Exception</span>
              <input value={exceptionText} onChange={(event) => setExceptionText(event.target.value)} placeholder="Only while carrying the Bone Compass" />
            </label>
          </div>
        </section>

        <aside className="stack">
          <section className="panel stack">
            <h2>Decision Panel</h2>
            <label className="field">
              <span>Verdict</span>
              <select value={verdict} onChange={(event) => setVerdict(event.target.value as CanonCheckVerdict)}>
                {canonCheckVerdicts.map((item) => <option key={item} value={item}>{prettyStatus(item)}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Reviewer Notes</span>
              <textarea value={reviewerNotes} onChange={(event) => setReviewerNotes(event.target.value)} />
            </label>
            <label className="actions-row small">
              <input type="checkbox" checked={createClaim} onChange={(event) => setCreateClaim(event.target.checked)} />
              Create a claim from this check
            </label>
            <button className="button primary" type="button" onClick={() => void handleSave()}>
              <CheckCircle2 size={17} /> Save Outcome
            </button>
            {savedMessage ? <p className="small" style={{ color: "var(--color-green)" }}>{savedMessage}</p> : null}
          </section>
          <section className="panel stack">
            <h2>Nearby Entities</h2>
            {nearbyEntities.length === 0 ? <p className="muted">Select entities to see nearby threads.</p> : nearbyEntities.map((entity) => <div className="card" key={entity.id}>{entity.name}</div>)}
          </section>
        </aside>
      </div>

      <section className="panel stack">
        <h2><Sparkles size={20} /> Likely Relevant Canon</h2>
        {rankedClaims.length === 0 ? (
          <EmptyState title="No relevant canon found">Select entities or tags to focus the archive.</EmptyState>
        ) : (
          <div className="grid two">
            {rankedClaims.map((ranked) => (
              <div className="stack" key={ranked.claim.id}>
                <ClaimCard claim={ranked.claim} entityName={entityName(worldEntities, ranked.claim.subjectEntityId)} sourceNames={sourceNames(worldSources, ranked.claim.sourceIds)} />
                <div className="small muted">Score {ranked.score}: {ranked.reasons.join(" ")}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="panel stack">
        <h2>Possible Conflicts</h2>
        {candidates.length === 0 ? (
          <p className="muted">This looks possible, but the archive is uncertain.</p>
        ) : (
          candidates.map((candidate) => (
            <ContradictionCard
              key={`${candidate.claimAId}-${candidate.type}`}
              contradiction={{
                id: `${candidate.claimAId}-${candidate.type}`,
                worldId: currentWorld.id,
                title: "Potential contradiction",
                claimAId: candidate.claimAId,
                claimBId: draftClaim?.id,
                type: candidate.type,
                severity: candidate.severity,
                status: "open",
                explanation: candidate.reason,
                createdAt: nowIso(),
                updatedAt: nowIso(),
              }}
              claimA={worldClaims.find((claim) => claim.id === candidate.claimAId)}
              claimB={draftClaim ?? undefined}
            />
          ))
        )}
      </section>

      <section className="panel stack">
        <h2>Unresolved Contradictions</h2>
        {worldContradictions.filter((item) => item.status === "open").length === 0 ? (
          <p className="muted">No open contradictions in this world.</p>
        ) : (
          worldContradictions.filter((item) => item.status === "open").slice(0, 6).map((item) => <div className="card" key={item.id}>{item.title}</div>)
        )}
      </section>
    </div>
  );
}

