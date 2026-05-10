import { describe, expect, it } from "vitest";
import type { Claim, Entity, Relationship } from "../data/schema";
import { scoreRelevantClaim, scoreRelevantClaims } from "../features/canonCheck/scoreRelevantClaims";

const entities: Entity[] = [
  {
    id: "entity_mara",
    worldId: "world_1",
    name: "Mara",
    type: "character",
    aliases: ["The Orchard Girl"],
    status: "canon",
    tags: ["moon-law"],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "entity_riverglass",
    worldId: "world_1",
    name: "Riverglass",
    type: "place",
    aliases: [],
    status: "canon",
    tags: ["river"],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
];

const baseClaim: Claim = {
  id: "claim_1",
  worldId: "world_1",
  title: "Mara cannot cross running water",
  text: "Mara cannot cross running water after moonrise.",
  status: "canon",
  confidence: "high",
  subjectEntityId: "entity_mara",
  valueText: "cross running water after moonrise",
  polarity: "denied",
  sourceIds: [],
  linkedEntityIds: ["entity_mara"],
  tags: ["moon-law"],
  supersedesClaimIds: [],
  supersededByClaimIds: [],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("scoreRelevantClaim", () => {
  it("rewards selected subjects, linked entities, aliases, tags, and canon status", () => {
    const score = scoreRelevantClaim({
      claim: baseClaim,
      selectedEntityIds: ["entity_mara"],
      inputText: "The Orchard Girl runs toward Riverglass.",
      allEntities: entities,
      relationships: [],
      selectedTags: ["moon-law"],
    });

    expect(score).toBe(270);
  });

  it("rewards claims connected through relationships to selected entities", () => {
    const relationships: Relationship[] = [
      {
        id: "rel_1",
        worldId: "world_1",
        fromEntityId: "entity_mara",
        toEntityId: "entity_riverglass",
        type: "related_to",
        status: "canon",
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
    ];

    const score = scoreRelevantClaim({
      claim: { ...baseClaim, id: "claim_2", subjectEntityId: "entity_riverglass", linkedEntityIds: ["entity_riverglass"], tags: [] },
      selectedEntityIds: ["entity_mara"],
      inputText: "",
      allEntities: entities,
      relationships,
      selectedTags: [],
    });

    expect(score).toBe(50);
  });

  it("sorts top scored claims and omits claims with no relevance", () => {
    const ranked = scoreRelevantClaims({
      claims: [
        baseClaim,
        { ...baseClaim, id: "claim_2", subjectEntityId: undefined, linkedEntityIds: [], tags: [], status: "deprecated" },
      ],
      selectedEntityIds: ["entity_mara"],
      inputText: "Mara reaches the river.",
      allEntities: entities,
      relationships: [],
      selectedTags: ["moon-law"],
      limit: 20,
    });

    expect(ranked).toHaveLength(1);
    expect(ranked[0].claim.id).toBe("claim_1");
  });
});

