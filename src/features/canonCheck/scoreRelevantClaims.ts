import type { Claim, Entity, Relationship } from "../../data/schema";

export interface ScoreRelevantClaimArgs {
  claim: Claim;
  selectedEntityIds: string[];
  inputText: string;
  allEntities: Entity[];
  relationships: Relationship[];
  selectedTags: string[];
}

export interface RankedClaim {
  claim: Claim;
  score: number;
  reasons: string[];
}

export interface ScoreRelevantClaimsArgs extends Omit<ScoreRelevantClaimArgs, "claim"> {
  claims: Claim[];
  limit?: number;
}

export function scoreRelevantClaim(args: ScoreRelevantClaimArgs): number {
  return scoreRelevantClaimWithReasons(args).score;
}

export function scoreRelevantClaimWithReasons({
  claim,
  selectedEntityIds,
  inputText,
  allEntities,
  relationships,
  selectedTags,
}: ScoreRelevantClaimArgs): RankedClaim {
  let score = 0;
  const reasons: string[] = [];
  const normalizedInput = inputText.toLowerCase();
  const selectedSet = new Set(selectedEntityIds);
  const relatedEntityIds = getRelatedEntityIds(selectedEntityIds, relationships);

  if (claim.subjectEntityId && selectedSet.has(claim.subjectEntityId)) {
    score += 100;
    reasons.push("Subject matches a selected entity.");
  }

  for (const entityId of claim.linkedEntityIds) {
    if (selectedSet.has(entityId)) {
      score += 80;
      reasons.push("Claim links to a selected entity.");
    }

    if (relatedEntityIds.has(entityId)) {
      score += 30;
      reasons.push("Claim is near a selected entity.");
    }
  }

  for (const entity of allEntities) {
    if (!claim.linkedEntityIds.includes(entity.id) && claim.subjectEntityId !== entity.id) continue;

    const names = [entity.name, ...entity.aliases]
      .map((name) => name.trim().toLowerCase())
      .filter(Boolean);

    if (names.some((name) => normalizedInput.includes(name))) {
      score += 50;
      reasons.push(`Input mentions ${entity.name}.`);
    }
  }

  const sharedTags = claim.tags.filter((tag) => selectedTags.includes(tag));
  if (sharedTags.length > 0) {
    score += sharedTags.length * 20;
    reasons.push(`Shares tag${sharedTags.length === 1 ? "" : "s"}: ${sharedTags.join(", ")}.`);
  }

  if (claim.status === "canon") {
    score += 20;
    reasons.push("Canon claim.");
  }

  if (claim.status === "disputed" || claim.status === "draft") {
    score += 10;
    reasons.push("Draft or disputed detail may matter.");
  }

  if (claim.status === "deprecated" || claim.status === "retconned") {
    score -= 30;
    reasons.push("Former truth receives lower priority.");
  }

  return { claim, score, reasons: [...new Set(reasons)] };
}

export function scoreRelevantClaims(args: ScoreRelevantClaimsArgs): RankedClaim[] {
  return args.claims
    .map((claim) => scoreRelevantClaimWithReasons({ ...args, claim }))
    .filter((ranked) => ranked.score > 0)
    .sort((a, b) => b.score - a.score || a.claim.title.localeCompare(b.claim.title))
    .slice(0, args.limit ?? 20);
}

function getRelatedEntityIds(selectedEntityIds: string[], relationships: Relationship[]): Set<string> {
  const selected = new Set(selectedEntityIds);
  const related = new Set<string>();

  for (const relationship of relationships) {
    if (selected.has(relationship.fromEntityId)) related.add(relationship.toEntityId);
    if (selected.has(relationship.toEntityId)) related.add(relationship.fromEntityId);
  }

  return related;
}

