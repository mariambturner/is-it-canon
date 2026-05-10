import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createDefaultPredicates,
  createId,
  db,
  deleteWorldCascade,
  emptyArchiveData,
  getAllWorldExports,
  getWorldExport,
  loadArchiveData,
  nowIso,
  putWorldExport,
  resetDemoWorld,
  slugify,
  type ArchiveData,
} from "./db";
import { parseWorldExport, parseWorldExportJson } from "./exportImport";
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

const currentWorldStorageKey = "is-it-canon-current-world";

interface CreateWorldInput {
  name: string;
  description?: string;
  genre?: string;
  logline?: string;
  tags: string[];
}

interface ArchiveContextValue {
  data: ArchiveData;
  loading: boolean;
  currentWorldId?: string;
  currentWorld?: World;
  worldEntities: Entity[];
  worldSources: Source[];
  worldPredicates: Predicate[];
  worldClaims: Claim[];
  worldRelationships: Relationship[];
  worldCanonChecks: CanonCheck[];
  worldContradictions: Contradiction[];
  setCurrentWorldId: (worldId: string | undefined) => void;
  refresh: () => Promise<void>;
  createWorld: (input: CreateWorldInput) => Promise<World>;
  upsertWorld: (world: World) => Promise<void>;
  deleteWorld: (worldId: string) => Promise<void>;
  seedDemo: () => Promise<void>;
  importWorldJson: (json: string) => Promise<WorldExport>;
  exportWorld: (worldId: string) => Promise<WorldExport>;
  exportAllWorlds: () => Promise<WorldExport[]>;
  upsertEntity: (entity: Entity) => Promise<void>;
  deleteEntity: (entityId: string) => Promise<void>;
  upsertSource: (source: Source) => Promise<void>;
  deleteSource: (sourceId: string) => Promise<void>;
  upsertPredicate: (predicate: Predicate) => Promise<void>;
  upsertClaim: (claim: Claim) => Promise<void>;
  deleteClaim: (claimId: string) => Promise<void>;
  upsertRelationship: (relationship: Relationship) => Promise<void>;
  deleteRelationship: (relationshipId: string) => Promise<void>;
  upsertCanonCheck: (canonCheck: CanonCheck) => Promise<void>;
  upsertContradiction: (contradiction: Contradiction) => Promise<void>;
  deleteContradiction: (contradictionId: string) => Promise<void>;
}

const ArchiveContext = createContext<ArchiveContextValue | null>(null);

export function ArchiveProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ArchiveData>(emptyArchiveData);
  const [loading, setLoading] = useState(true);
  const [currentWorldId, setCurrentWorldIdState] = useState<string | undefined>(() => {
    return window.localStorage.getItem(currentWorldStorageKey) ?? undefined;
  });

  const refresh = useCallback(async () => {
    const next = await loadArchiveData();
    setData(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const activeWorlds = data.worlds.filter((world) => !world.archived);
    if (currentWorldId && data.worlds.some((world) => world.id === currentWorldId)) return;
    const nextWorldId = activeWorlds[0]?.id;
    if (nextWorldId) {
      window.localStorage.setItem(currentWorldStorageKey, nextWorldId);
      setCurrentWorldIdState(nextWorldId);
    }
  }, [currentWorldId, data.worlds]);

  const setCurrentWorldId = useCallback((worldId: string | undefined) => {
    if (worldId) {
      window.localStorage.setItem(currentWorldStorageKey, worldId);
    } else {
      window.localStorage.removeItem(currentWorldStorageKey);
    }
    setCurrentWorldIdState(worldId);
  }, []);

  const createWorld = useCallback(
    async (input: CreateWorldInput) => {
      const createdAt = nowIso();
      const world: World = {
        id: createId("world"),
        name: input.name.trim(),
        slug: slugify(input.name),
        description: input.description?.trim() || undefined,
        genre: input.genre?.trim() || undefined,
        logline: input.logline?.trim() || undefined,
        tags: input.tags,
        createdAt,
        updatedAt: createdAt,
        archived: false,
      };

      await db.transaction("rw", db.worlds, db.predicates, async () => {
        await db.worlds.put(world);
        await db.predicates.bulkPut(createDefaultPredicates(world.id));
      });
      setCurrentWorldId(world.id);
      await refresh();
      return world;
    },
    [refresh, setCurrentWorldId],
  );

  const upsertWorld = useCallback(
    async (world: World) => {
      await db.worlds.put({ ...world, updatedAt: nowIso() });
      await refresh();
    },
    [refresh],
  );

  const deleteWorld = useCallback(
    async (worldId: string) => {
      await deleteWorldCascade(worldId);
      if (currentWorldId === worldId) setCurrentWorldId(undefined);
      await refresh();
    },
    [currentWorldId, refresh, setCurrentWorldId],
  );

  const seedDemo = useCallback(async () => {
    await resetDemoWorld();
    setCurrentWorldId("world_glass_orchard");
    await refresh();
  }, [refresh, setCurrentWorldId]);

  const importWorldJson = useCallback(
    async (json: string) => {
      const parsed = parseWorldExportJson(json);
      await putWorldExport(parseWorldExport(parsed));
      setCurrentWorldId(parsed.world.id);
      await refresh();
      return parsed;
    },
    [refresh, setCurrentWorldId],
  );

  const value = useMemo<ArchiveContextValue>(() => {
    const currentWorld = data.worlds.find((world) => world.id === currentWorldId);
    const worldId = currentWorld?.id;
    const byWorld = <T extends { worldId: string }>(records: T[]) =>
      worldId ? records.filter((record) => record.worldId === worldId) : [];

    const worldEntities = byWorld(data.entities).sort((a, b) => a.name.localeCompare(b.name));
    const worldSources = byWorld(data.sources).sort((a, b) => a.title.localeCompare(b.title));
    const worldPredicates = byWorld(data.predicates).sort((a, b) => a.label.localeCompare(b.label));
    const worldClaims = byWorld(data.claims).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const worldRelationships = byWorld(data.relationships);
    const worldCanonChecks = byWorld(data.canonChecks);
    const worldContradictions = byWorld(data.contradictions);

    return {
      data,
      loading,
      currentWorldId,
      currentWorld,
      worldEntities,
      worldSources,
      worldPredicates,
      worldClaims,
      worldRelationships,
      worldCanonChecks,
      worldContradictions,
      setCurrentWorldId,
      refresh,
      createWorld,
      upsertWorld,
      deleteWorld,
      seedDemo,
      importWorldJson,
      exportWorld: getWorldExport,
      exportAllWorlds: getAllWorldExports,
      upsertEntity: async (entity) => {
        await db.entities.put({ ...entity, updatedAt: nowIso() });
        await refresh();
      },
      deleteEntity: async (entityId) => {
        await db.entities.delete(entityId);
        await refresh();
      },
      upsertSource: async (source) => {
        await db.sources.put({ ...source, updatedAt: nowIso() });
        await refresh();
      },
      deleteSource: async (sourceId) => {
        await db.sources.delete(sourceId);
        await refresh();
      },
      upsertPredicate: async (predicate) => {
        await db.predicates.put({ ...predicate, updatedAt: nowIso() });
        await refresh();
      },
      upsertClaim: async (claim) => {
        await db.claims.put({ ...claim, updatedAt: nowIso() });
        await refresh();
      },
      deleteClaim: async (claimId) => {
        await db.claims.delete(claimId);
        await refresh();
      },
      upsertRelationship: async (relationship) => {
        await db.relationships.put({ ...relationship, updatedAt: nowIso() });
        await refresh();
      },
      deleteRelationship: async (relationshipId) => {
        await db.relationships.delete(relationshipId);
        await refresh();
      },
      upsertCanonCheck: async (canonCheck) => {
        await db.canonChecks.put({ ...canonCheck, updatedAt: nowIso() });
        await refresh();
      },
      upsertContradiction: async (contradiction) => {
        await db.contradictions.put({ ...contradiction, updatedAt: nowIso() });
        await refresh();
      },
      deleteContradiction: async (contradictionId) => {
        await db.contradictions.delete(contradictionId);
        await refresh();
      },
    };
  }, [
    data,
    loading,
    currentWorldId,
    setCurrentWorldId,
    refresh,
    createWorld,
    upsertWorld,
    deleteWorld,
    seedDemo,
    importWorldJson,
  ]);

  return <ArchiveContext.Provider value={value}>{children}</ArchiveContext.Provider>;
}

export function useArchive(): ArchiveContextValue {
  const value = useContext(ArchiveContext);
  if (!value) throw new Error("useArchive must be used within ArchiveProvider.");
  return value;
}

