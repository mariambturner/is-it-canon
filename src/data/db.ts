import Dexie, { type Table } from "dexie";
import type {
  CanonCheck,
  Claim,
  Contradiction,
  Entity,
  Predicate,
  Relationship,
  Source,
  World,
  WorldExport,
} from "./schema";
import { demoWorld } from "./seedDemoWorld";
import { prepareWorldExport } from "./exportImport";

export class CanonArchiveDatabase extends Dexie {
  worlds!: Table<World, string>;
  entities!: Table<Entity, string>;
  sources!: Table<Source, string>;
  predicates!: Table<Predicate, string>;
  claims!: Table<Claim, string>;
  relationships!: Table<Relationship, string>;
  canonChecks!: Table<CanonCheck, string>;
  contradictions!: Table<Contradiction, string>;

  constructor() {
    super("is-it-canon");
    this.version(1).stores({
      worlds: "id, slug, archived, updatedAt",
      entities: "id, worldId, type, status, name, *tags",
      sources: "id, worldId, type, status, title, *tags",
      predicates: "id, worldId, kind, label",
      claims: "id, worldId, status, subjectEntityId, predicateId, title, *tags",
      relationships: "id, worldId, fromEntityId, toEntityId, type, status",
      canonChecks: "id, worldId, verdict, updatedAt",
      contradictions: "id, worldId, status, severity, claimAId, claimBId, createdAt, updatedAt",
    });
    this.version(2).stores({
      contradictions: "id, worldId, status, severity, claimAId, claimBId, createdAt, updatedAt",
    });
  }
}

export const db = new CanonArchiveDatabase();

export interface ArchiveData {
  worlds: World[];
  entities: Entity[];
  sources: Source[];
  predicates: Predicate[];
  claims: Claim[];
  relationships: Relationship[];
  canonChecks: CanonCheck[];
  contradictions: Contradiction[];
}

export const emptyArchiveData: ArchiveData = {
  worlds: [],
  entities: [],
  sources: [],
  predicates: [],
  claims: [],
  relationships: [],
  canonChecks: [],
  contradictions: [],
};

export async function loadArchiveData(): Promise<ArchiveData> {
  const [
    worlds,
    entities,
    sources,
    predicates,
    claims,
    relationships,
    canonChecks,
    contradictions,
  ] = await Promise.all([
    db.worlds.orderBy("updatedAt").reverse().toArray(),
    db.entities.toArray(),
    db.sources.toArray(),
    db.predicates.toArray(),
    db.claims.toArray(),
    db.relationships.toArray(),
    db.canonChecks.orderBy("updatedAt").reverse().toArray(),
    db.contradictions.orderBy("createdAt").reverse().toArray(),
  ]);

  return { worlds, entities, sources, predicates, claims, relationships, canonChecks, contradictions };
}

export async function putWorldExport(worldExport: WorldExport): Promise<void> {
  await db.transaction(
    "rw",
    [
      db.worlds,
      db.entities,
      db.sources,
      db.predicates,
      db.claims,
      db.relationships,
      db.canonChecks,
      db.contradictions,
    ],
    async () => {
      await db.worlds.put(worldExport.world);
      await db.entities.bulkPut(worldExport.entities);
      await db.sources.bulkPut(worldExport.sources);
      await db.predicates.bulkPut(worldExport.predicates);
      await db.claims.bulkPut(worldExport.claims);
      await db.relationships.bulkPut(worldExport.relationships);
      await db.canonChecks.bulkPut(worldExport.canonChecks);
      await db.contradictions.bulkPut(worldExport.contradictions);
    },
  );
}

export async function deleteWorldCascade(worldId: string): Promise<void> {
  await db.transaction(
    "rw",
    [
      db.worlds,
      db.entities,
      db.sources,
      db.predicates,
      db.claims,
      db.relationships,
      db.canonChecks,
      db.contradictions,
    ],
    async () => {
      await Promise.all([
        db.worlds.delete(worldId),
        db.entities.where("worldId").equals(worldId).delete(),
        db.sources.where("worldId").equals(worldId).delete(),
        db.predicates.where("worldId").equals(worldId).delete(),
        db.claims.where("worldId").equals(worldId).delete(),
        db.relationships.where("worldId").equals(worldId).delete(),
        db.canonChecks.where("worldId").equals(worldId).delete(),
        db.contradictions.where("worldId").equals(worldId).delete(),
      ]);
    },
  );
}

export async function getWorldExport(worldId: string): Promise<WorldExport> {
  const world = await db.worlds.get(worldId);
  if (!world) throw new Error("World not found.");

  const [entities, sources, predicates, claims, relationships, canonChecks, contradictions] = await Promise.all([
    db.entities.where("worldId").equals(worldId).toArray(),
    db.sources.where("worldId").equals(worldId).toArray(),
    db.predicates.where("worldId").equals(worldId).toArray(),
    db.claims.where("worldId").equals(worldId).toArray(),
    db.relationships.where("worldId").equals(worldId).toArray(),
    db.canonChecks.where("worldId").equals(worldId).toArray(),
    db.contradictions.where("worldId").equals(worldId).toArray(),
  ]);

  return prepareWorldExport({ world, entities, sources, predicates, claims, relationships, canonChecks, contradictions });
}

export async function getAllWorldExports(): Promise<WorldExport[]> {
  const worlds = await db.worlds.toArray();
  return Promise.all(worlds.map((world) => getWorldExport(world.id)));
}

export async function resetDemoWorld(): Promise<void> {
  await deleteWorldCascade(demoWorld.world.id);
  await putWorldExport(demoWorld);
}

export function createId(prefix: string): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.randomUUID) return `${prefix}_${cryptoApi.randomUUID()}`;
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "world";
}

export function parseList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function createDefaultPredicates(worldId: string): Predicate[] {
  const createdAt = nowIso();
  const definitions: Array<[Predicate["label"], Predicate["kind"], Predicate["cardinality"], string | undefined]> = [
    ["species", "attribute", "single", "species"],
    ["home", "attribute", "single", "home"],
    ["appearance", "appearance", "many", undefined],
    ["can", "capability", "many", "capability"],
    ["cannot", "capability", "many", "capability"],
    ["parent of", "relationship", "many", "family"],
    ["sibling of", "relationship", "many", "family"],
    ["located in", "relationship", "many", "location"],
    ["member of", "relationship", "many", "membership"],
    ["exception to", "rule", "many", undefined],
    ["life status", "attribute", "single", "life-status"],
  ];

  return definitions.map(([label, kind, cardinality, conflictGroup]) => ({
    id: `predicate_${worldId}_${slugify(label)}`,
    worldId,
    label,
    kind,
    cardinality,
    conflictGroup,
    createdAt,
    updatedAt: createdAt,
  })) as Predicate[];
}
