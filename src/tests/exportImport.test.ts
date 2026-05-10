import { describe, expect, it } from "vitest";
import { demoWorld } from "../data/seedDemoWorld";
import { parseWorldExport, prepareWorldExport } from "../data/exportImport";

describe("export and import validation", () => {
  it("accepts a valid world export and keeps normalized record counts", () => {
    const parsed = parseWorldExport(demoWorld);

    expect(parsed.world.name).toBe("The Glass Orchard");
    expect(parsed.entities.length).toBeGreaterThan(0);
    expect(parsed.claims.length).toBeGreaterThan(0);
  });

  it("rejects records that belong to a different world", () => {
    const invalid = {
      ...demoWorld,
      entities: [{ ...demoWorld.entities[0], worldId: "other_world" }],
    };

    expect(() => parseWorldExport(invalid)).toThrow(/belong to the exported world/i);
  });

  it("prepares exports with a fresh timestamp and stable app metadata", () => {
    const prepared = prepareWorldExport({
      world: demoWorld.world,
      entities: demoWorld.entities,
      sources: demoWorld.sources,
      predicates: demoWorld.predicates,
      claims: demoWorld.claims,
      relationships: demoWorld.relationships,
      canonChecks: demoWorld.canonChecks,
      contradictions: demoWorld.contradictions,
    });

    expect(prepared.schemaVersion).toBe("0.1.0");
    expect(prepared.appName).toBe("Is It Canon?");
    expect(Date.parse(prepared.exportedAt)).not.toBeNaN();
  });
});

