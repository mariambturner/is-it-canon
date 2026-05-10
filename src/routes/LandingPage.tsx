import { Archive, Download, Plus, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useArchive } from "../data/ArchiveContext";
import { readFileText } from "./routeHelpers";

export function LandingPage() {
  const { createWorld, seedDemo, importWorldJson } = useArchive();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState("");

  async function handleCreateWorld() {
    try {
      setError("");
      const world = await createWorld({
        name: "Untitled World",
        description: "A fresh archive waiting for its first truth.",
        genre: "",
        logline: "",
        tags: ["new-world"],
      });
      navigate(`/worlds/${world.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The archive could not create that world.");
    }
  }

  async function handleOpenDemo() {
    try {
      setError("");
      await seedDemo();
      navigate("/worlds/world_glass_orchard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The archive could not open the demo world.");
    }
  }

  async function handleImport(file: File | undefined) {
    if (!file) return;
    try {
      setError("");
      const text = await readFileText(file);
      const imported = await importWorldJson(text);
      navigate(`/worlds/${imported.world.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The archive could not import that backup.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="hero">
      <div className="hero-grid">
        <div className="stack">
          <div className="brand-mark" style={{ color: "var(--color-ink)", background: "var(--color-panel)" }}>
            <Archive />
          </div>
          <h1>Is It Canon?</h1>
          <p className="lede">
            A local-first continuity engine for fictional worlds. Track characters, places, rules,
            sources, contradictions, and retcons without flattening your story into a spreadsheet.
          </p>
          <div className="hero-actions">
            <button className="button primary" type="button" onClick={handleCreateWorld}>
              <Plus size={17} /> Create a World
            </button>
            <button className="button" type="button" onClick={handleOpenDemo}>
              <Download size={17} /> Open Demo World
            </button>
            <button className="button ghost" type="button" onClick={() => fileRef.current?.click()}>
              <Upload size={17} /> Import Backup
            </button>
            <input
              ref={fileRef}
              hidden
              type="file"
              accept="application/json,.json"
              onChange={(event) => void handleImport(event.target.files?.[0])}
            />
          </div>
          {error ? <p className="small" style={{ color: "var(--color-danger)" }}>{error}</p> : null}
        </div>
        <div className="panel stack">
          <h2>Before the story contradicts itself, ask the archive.</h2>
          <p className="muted">
            Store source-linked claims, connect them to entities, and review new details against the
            older truths already living in the world.
          </p>
          <div className="grid two">
            {["Canon claims", "Source excerpts", "Relationship graph", "Review queue"].map((label) => (
              <div className="stat" key={label}>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
