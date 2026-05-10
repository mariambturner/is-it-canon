import { describe, expect, it } from "vitest";
import type { Claim, Predicate } from "../data/schema";
import { detectPotentialContradictions } from "../features/canonCheck/detectContradictions";

const predicates: Predicate[] = [
  {
    id: "predicate_species",
    worldId: "world_1",
    label: "species",
    kind: "attribute",
    cardinality: "single",
    conflictGroup: "species",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "predicate_can",
    worldId: "world_1",
    label: "can",
    kind: "capability",
    cardinality: "many",
    conflictGroup: "capability",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "predicate_cannot",
    worldId: "world_1",
    label: "cannot",
    kind: "capability",
    cardinality: "many",
    conflictGroup: "capability",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
];

const baseClaim: Claim = {
  id: "claim_a",
  worldId: "world_1",
  title: "Mara species",
  text: "Mara is human.",
  status: "canon",
  confidence: "high",
  subjectEntityId: "entity_mara",
  predicateId: "predicate_species",
  valueText: "human",
  polarity: "affirmed",
  sourceIds: [],
  linkedEntityIds: ["entity_mara"],
  tags: [],
  supersedesClaimIds: [],
  supersededByClaimIds: [],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("detectPotentialContradictions", () => {
  it("detects single-value conflicts for different values on the same predicate", () => {
    const candidates = detectPotentialContradictions({
      newClaim: { ...baseClaim, id: "claim_b", valueText: "moon-moth" },
      existingClaims: [baseClaim],
      predicates,
    });

    expect(candidates).toEqual([
      expect.objectContaining({
        type: "single_value_conflict",
        claimAId: "claim_a",
        claimBId: "claim_b",
        severity: "high",
      }),
    ]);
  });

  it("detects can and cannot conflicts in the same conflict group", () => {
    const existing: Claim = {
      ...baseClaim,
      id: "claim_can",
      title: "Mara can cross",
      predicateId: "predicate_can",
      valueText: "cross running water after moonrise",
      polarity: "affirmed",
    };
    const incoming: Claim = {
      ...baseClaim,
      id: "claim_cannot",
      title: "Mara cannot cross",
      predicateId: "predicate_cannot",
      valueText: "cross running water after moonrise",
      polarity: "denied",
    };

    const candidates = detectPotentialContradictions({
      newClaim: incoming,
      existingClaims: [existing],
      predicates,
    });

    expect(candidates).toEqual([
      expect.objectContaining({
        type: "can_cannot_conflict",
        claimAId: "claim_can",
        claimBId: "claim_cannot",
        severity: "high",
      }),
    ]);
  });

  it("ignores deprecated and retconned existing claims", () => {
    const candidates = detectPotentialContradictions({
      newClaim: { ...baseClaim, id: "claim_b", valueText: "moon-moth" },
      existingClaims: [{ ...baseClaim, status: "retconned" }],
      predicates,
    });

    expect(candidates).toEqual([]);
  });
});

