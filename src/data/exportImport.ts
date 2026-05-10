import { z } from "zod";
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
import { worldExportSchema } from "./schema";

export interface PrepareWorldExportArgs {
  world: World;
  entities: Entity[];
  sources: Source[];
  predicates: Predicate[];
  claims: Claim[];
  relationships: Relationship[];
  canonChecks: CanonCheck[];
  contradictions: Contradiction[];
}

export function prepareWorldExport(args: PrepareWorldExportArgs): WorldExport {
  return {
    schemaVersion: "0.1.0",
    exportedAt: new Date().toISOString(),
    appName: "Is It Canon?",
    world: args.world,
    entities: args.entities,
    sources: args.sources,
    predicates: args.predicates,
    claims: args.claims,
    relationships: args.relationships,
    canonChecks: args.canonChecks,
    contradictions: args.contradictions,
  };
}

export function parseWorldExport(input: unknown): WorldExport {
  try {
    const parsed = worldExportSchema.parse(input);
    assertRecordsBelongToWorld(parsed);
    return parsed;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const first = error.issues[0];
      throw new Error(first ? `Invalid world export: ${first.path.join(".")} ${first.message}` : "Invalid world export.");
    }
    throw error;
  }
}

export function parseWorldExportJson(json: string): WorldExport {
  let input: unknown;
  try {
    input = JSON.parse(json);
  } catch {
    throw new Error("Invalid world export: the file is not valid JSON.");
  }

  return parseWorldExport(input);
}

function assertRecordsBelongToWorld(worldExport: WorldExport): void {
  const worldId = worldExport.world.id;
  const groups: Array<[string, Array<{ worldId: string }>]> = [
    ["entities", worldExport.entities],
    ["sources", worldExport.sources],
    ["predicates", worldExport.predicates],
    ["claims", worldExport.claims],
    ["relationships", worldExport.relationships],
    ["canonChecks", worldExport.canonChecks],
    ["contradictions", worldExport.contradictions],
  ];

  for (const [label, records] of groups) {
    const badRecord = records.find((record) => record.worldId !== worldId);
    if (badRecord) {
      throw new Error(`Invalid world export: all ${label} must belong to the exported world.`);
    }
  }
}

export function serializeWorldExport(worldExport: WorldExport): string {
  return JSON.stringify(worldExport, null, 2);
}

