import type { Claim, Entity, Source } from "../data/schema";

export function downloadJson(filename: string, value: unknown): void {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function readFileText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error ?? new Error("The archive could not read that file."));
    reader.readAsText(file);
  });
}

export function byId<T extends { id: string }>(records: T[]): Map<string, T> {
  return new Map(records.map((record) => [record.id, record]));
}

export function entityName(entities: Entity[], entityId: string | undefined): string | undefined {
  return entityId ? entities.find((entity) => entity.id === entityId)?.name : undefined;
}

export function sourceNames(sources: Source[], sourceIds: string[]): string[] {
  return sourceIds.map((sourceId) => sources.find((source) => source.id === sourceId)?.title).filter(Boolean) as string[];
}

export function claimTitle(claims: Claim[], claimId: string | undefined): string | undefined {
  return claimId ? claims.find((claim) => claim.id === claimId)?.title : undefined;
}

export function includesText(value: string | undefined, query: string): boolean {
  return (value ?? "").toLowerCase().includes(query.toLowerCase());
}

