import { z } from "zod";

export type ID = string;

export const canonStatuses = [
  "canon",
  "draft",
  "disputed",
  "variant",
  "retconned",
  "deprecated",
  "apocryphal",
] as const;

export type CanonStatus = (typeof canonStatuses)[number];

export const entityTypes = [
  "character",
  "place",
  "species",
  "faction",
  "object",
  "event",
  "rule",
  "motif",
  "term",
] as const;

export type EntityType = (typeof entityTypes)[number];

export const sourceTypes = [
  "chapter",
  "scene",
  "outline",
  "note",
  "session",
  "illustration",
  "published",
  "other",
] as const;

export type SourceType = (typeof sourceTypes)[number];

export const predicateKinds = [
  "attribute",
  "relationship",
  "capability",
  "rule",
  "timeline",
  "appearance",
  "custom",
] as const;

export type PredicateKind = (typeof predicateKinds)[number];

export const relationshipTypes = [
  "related_to",
  "appears_in",
  "located_in",
  "member_of",
  "enemy_of",
  "ally_of",
  "parent_of",
  "child_of",
  "sibling_of",
  "loves",
  "hates",
  "causes",
  "prevents",
  "modifies",
  "exception_to",
  "contradicts",
  "supports",
  "custom",
] as const;

export type RelationshipType = (typeof relationshipTypes)[number];

export const confidenceLevels = ["low", "medium", "high"] as const;
export type Confidence = (typeof confidenceLevels)[number];

export const polarities = ["affirmed", "denied", "uncertain"] as const;
export type Polarity = (typeof polarities)[number];

export const canonCheckVerdicts = [
  "canon_compatible",
  "needs_review",
  "contradiction",
  "new_exception",
  "retcon",
  "variant",
  "not_checked",
] as const;

export type CanonCheckVerdict = (typeof canonCheckVerdicts)[number];

export const contradictionTypes = [
  "single_value_conflict",
  "can_cannot_conflict",
  "timeline_conflict",
  "relationship_conflict",
  "manual",
  "other",
] as const;

export type ContradictionType = (typeof contradictionTypes)[number];

export const severityLevels = ["low", "medium", "high"] as const;
export type Severity = (typeof severityLevels)[number];

export const contradictionStatuses = [
  "open",
  "intentional",
  "resolved",
  "ignored",
  "needs_more_context",
] as const;

export type ContradictionStatus = (typeof contradictionStatuses)[number];

export interface World {
  id: ID;
  name: string;
  slug: string;
  description?: string;
  genre?: string;
  logline?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  archived: boolean;
}

export interface Entity {
  id: ID;
  worldId: ID;
  name: string;
  type: EntityType;
  aliases: string[];
  shortDescription?: string;
  longDescription?: string;
  status: CanonStatus;
  tags: string[];
  imageUrl?: string;
  sortOrder?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Source {
  id: ID;
  worldId: ID;
  title: string;
  type: SourceType;
  status: CanonStatus;
  citationLabel?: string;
  dateInWorld?: string;
  realDate?: string;
  excerpt?: string;
  notes?: string;
  linkedEntityIds: ID[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Predicate {
  id: ID;
  worldId: ID;
  label: string;
  kind: PredicateKind;
  cardinality: "single" | "many";
  inversePredicateId?: ID;
  conflictGroup?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Claim {
  id: ID;
  worldId: ID;
  title: string;
  text: string;
  status: CanonStatus;
  confidence: Confidence;
  subjectEntityId?: ID;
  predicateId?: ID;
  objectEntityId?: ID;
  valueText?: string;
  polarity: Polarity;
  scopeNote?: string;
  exceptionText?: string;
  timeScope?: string;
  locationScopeEntityId?: ID;
  sourceIds: ID[];
  linkedEntityIds: ID[];
  tags: string[];
  supersedesClaimIds: ID[];
  supersededByClaimIds: ID[];
  createdAt: string;
  updatedAt: string;
}

export interface Relationship {
  id: ID;
  worldId: ID;
  fromEntityId: ID;
  toEntityId: ID;
  type: RelationshipType;
  customLabel?: string;
  claimId?: ID;
  sourceId?: ID;
  status: CanonStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CanonCheck {
  id: ID;
  worldId: ID;
  title: string;
  inputText: string;
  selectedEntityIds: ID[];
  suggestedClaimIds: ID[];
  potentialContradictionIds: ID[];
  verdict: CanonCheckVerdict;
  reviewerNotes?: string;
  createdClaimIds: ID[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Contradiction {
  id: ID;
  worldId: ID;
  title: string;
  claimAId: ID;
  claimBId?: ID;
  canonCheckId?: ID;
  type: ContradictionType;
  severity: Severity;
  status: ContradictionStatus;
  explanation?: string;
  resolutionNotes?: string;
  resolutionClaimId?: ID;
  createdAt: string;
  updatedAt: string;
}

export interface WorldExport {
  schemaVersion: "0.1.0";
  exportedAt: string;
  appName: "Is It Canon?";
  world: World;
  entities: Entity[];
  sources: Source[];
  predicates: Predicate[];
  claims: Claim[];
  relationships: Relationship[];
  canonChecks: CanonCheck[];
  contradictions: Contradiction[];
}

const timestampSchema = z.string().min(1);
const idSchema = z.string().min(1);

export const worldSchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  genre: z.string().optional(),
  logline: z.string().optional(),
  tags: z.array(z.string()).default([]),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
  archived: z.boolean().default(false),
});

export const entitySchema = z.object({
  id: idSchema,
  worldId: idSchema,
  name: z.string().min(1),
  type: z.enum(entityTypes),
  aliases: z.array(z.string()).default([]),
  shortDescription: z.string().optional(),
  longDescription: z.string().optional(),
  status: z.enum(canonStatuses),
  tags: z.array(z.string()).default([]),
  imageUrl: z.string().optional(),
  sortOrder: z.number().optional(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const sourceSchema = z.object({
  id: idSchema,
  worldId: idSchema,
  title: z.string().min(1),
  type: z.enum(sourceTypes),
  status: z.enum(canonStatuses),
  citationLabel: z.string().optional(),
  dateInWorld: z.string().optional(),
  realDate: z.string().optional(),
  excerpt: z.string().optional(),
  notes: z.string().optional(),
  linkedEntityIds: z.array(idSchema).default([]),
  tags: z.array(z.string()).default([]),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const predicateSchema = z.object({
  id: idSchema,
  worldId: idSchema,
  label: z.string().min(1),
  kind: z.enum(predicateKinds),
  cardinality: z.enum(["single", "many"]),
  inversePredicateId: idSchema.optional(),
  conflictGroup: z.string().optional(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const claimSchema = z.object({
  id: idSchema,
  worldId: idSchema,
  title: z.string().min(1),
  text: z.string().min(1),
  status: z.enum(canonStatuses),
  confidence: z.enum(confidenceLevels),
  subjectEntityId: idSchema.optional(),
  predicateId: idSchema.optional(),
  objectEntityId: idSchema.optional(),
  valueText: z.string().optional(),
  polarity: z.enum(polarities),
  scopeNote: z.string().optional(),
  exceptionText: z.string().optional(),
  timeScope: z.string().optional(),
  locationScopeEntityId: idSchema.optional(),
  sourceIds: z.array(idSchema).default([]),
  linkedEntityIds: z.array(idSchema).default([]),
  tags: z.array(z.string()).default([]),
  supersedesClaimIds: z.array(idSchema).default([]),
  supersededByClaimIds: z.array(idSchema).default([]),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const relationshipSchema = z.object({
  id: idSchema,
  worldId: idSchema,
  fromEntityId: idSchema,
  toEntityId: idSchema,
  type: z.enum(relationshipTypes),
  customLabel: z.string().optional(),
  claimId: idSchema.optional(),
  sourceId: idSchema.optional(),
  status: z.enum(canonStatuses),
  notes: z.string().optional(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const canonCheckSchema = z.object({
  id: idSchema,
  worldId: idSchema,
  title: z.string().min(1),
  inputText: z.string().min(1),
  selectedEntityIds: z.array(idSchema).default([]),
  suggestedClaimIds: z.array(idSchema).default([]),
  potentialContradictionIds: z.array(idSchema).default([]),
  verdict: z.enum(canonCheckVerdicts),
  reviewerNotes: z.string().optional(),
  createdClaimIds: z.array(idSchema).default([]),
  tags: z.array(z.string()).default([]),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const contradictionSchema = z.object({
  id: idSchema,
  worldId: idSchema,
  title: z.string().min(1),
  claimAId: idSchema,
  claimBId: idSchema.optional(),
  canonCheckId: idSchema.optional(),
  type: z.enum(contradictionTypes),
  severity: z.enum(severityLevels),
  status: z.enum(contradictionStatuses),
  explanation: z.string().optional(),
  resolutionNotes: z.string().optional(),
  resolutionClaimId: idSchema.optional(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const worldExportSchema = z.object({
  schemaVersion: z.literal("0.1.0"),
  exportedAt: timestampSchema,
  appName: z.literal("Is It Canon?"),
  world: worldSchema,
  entities: z.array(entitySchema).default([]),
  sources: z.array(sourceSchema).default([]),
  predicates: z.array(predicateSchema).default([]),
  claims: z.array(claimSchema).default([]),
  relationships: z.array(relationshipSchema).default([]),
  canonChecks: z.array(canonCheckSchema).default([]),
  contradictions: z.array(contradictionSchema).default([]),
});

export const statusCopy: Record<CanonStatus, string> = {
  canon: "The archive accepts this.",
  draft: "The ink is still wet.",
  disputed: "The archive is arguing with itself.",
  variant: "True somewhere, not everywhere.",
  retconned: "A former truth with a ghost.",
  deprecated: "Kept for memory, not continuity.",
  apocryphal: "Beautiful, suspicious, unofficial.",
};
