import type { Claim, ContradictionType, Predicate, Severity } from "../../data/schema";

export interface ContradictionCandidate {
  type: ContradictionType;
  claimAId: string;
  claimBId: string;
  severity: Severity;
  reason: string;
}

export interface DetectPotentialContradictionsArgs {
  newClaim: Claim;
  existingClaims: Claim[];
  predicates: Predicate[];
}

const inactiveStatuses = new Set(["deprecated", "retconned"]);

export function detectPotentialContradictions({
  newClaim,
  existingClaims,
  predicates,
}: DetectPotentialContradictionsArgs): ContradictionCandidate[] {
  const candidates: ContradictionCandidate[] = [];
  const predicate = predicates.find((candidate) => candidate.id === newClaim.predicateId);

  if (!predicate || !newClaim.subjectEntityId) return candidates;

  for (const existing of existingClaims) {
    if (existing.id === newClaim.id) continue;
    if (inactiveStatuses.has(existing.status)) continue;
    if (existing.subjectEntityId !== newClaim.subjectEntityId) continue;

    const existingPredicate = predicates.find((candidate) => candidate.id === existing.predicateId);

    if (isSingleValueConflict(existing, newClaim, predicate)) {
      candidates.push({
        type: "single_value_conflict",
        claimAId: existing.id,
        claimBId: newClaim.id,
        severity: existing.status === "canon" ? "high" : "medium",
        reason: "This predicate allows one value, but two different values were found.",
      });
      continue;
    }

    if (isCapabilityConflict(existing, newClaim, existingPredicate, predicate)) {
      candidates.push({
        type: "can_cannot_conflict",
        claimAId: existing.id,
        claimBId: newClaim.id,
        severity: "high",
        reason: "One claim affirms this ability while another denies it.",
      });
    }
  }

  return candidates;
}

function isSingleValueConflict(existing: Claim, incoming: Claim, predicate: Predicate): boolean {
  if (predicate.cardinality !== "single") return false;
  if (existing.predicateId !== incoming.predicateId) return false;

  const existingValue = normalizeValue(existing.objectEntityId ?? existing.valueText);
  const incomingValue = normalizeValue(incoming.objectEntityId ?? incoming.valueText);

  if (!existingValue || !incomingValue) return false;
  return existingValue !== incomingValue;
}

function isCapabilityConflict(
  existing: Claim,
  incoming: Claim,
  existingPredicate: Predicate | undefined,
  incomingPredicate: Predicate,
): boolean {
  if (incomingPredicate.kind !== "capability" || existingPredicate?.kind !== "capability") return false;
  if (!incomingPredicate.conflictGroup || incomingPredicate.conflictGroup !== existingPredicate.conflictGroup) return false;

  const existingValue = normalizeValue(existing.valueText ?? existing.objectEntityId);
  const incomingValue = normalizeValue(incoming.valueText ?? incoming.objectEntityId);

  if (!existingValue || existingValue !== incomingValue) return false;
  return existing.polarity !== incoming.polarity;
}

function normalizeValue(value: string | undefined): string {
  return (value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

