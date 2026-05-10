import { Download, RotateCcw, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EmptyState } from "../components/EmptyState";
import { useArchive } from "../data/ArchiveContext";
import { downloadJson, readFileText } from "./routeHelpers";

export function SettingsPage() {
  const {
    currentWorld,
    currentWorldId,
    deleteWorld,
    exportWorld,
    exportAllWorlds,
    importWorldJson,
    seedDemo,
  } = useArchive();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleExportCurrent() {
    if (!currentWorldId) return;
    const worldExport = await exportWorld(currentWorldId);
    downloadJson(`${worldExport.world.slug || "world"}-canon-export.json`, worldExport);
  }

  async function handleExportAll() {
    const exports = await exportAllWorlds();
    downloadJson("is-it-canon-all-worlds.json", {
      appName: "Is It Canon?",
      exportedAt: new Date().toISOString(),
      worlds: exports,
    });
  }

  async function handleImport(file: File | undefined) {
    if (!file) return;
    try {
      setError("");
      setMessage("");
      const text = await readFileText(file);
      const imported = await importWorldJson(text);
      setMessage(`Imported ${imported.world.name}.`);
      navigate(`/worlds/${imported.world.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The archive could not import that backup.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p className="lede">Move your archive in and out of the browser, reset the demo, or clear a world.</p>
        </div>
      </div>
      <section className="panel stack">
        <h2>Data</h2>
        {!currentWorld ? (
          <EmptyState title="No current world">Create, open, or import a world before exporting the current archive.</EmptyState>
        ) : (
          <div className="actions-row">
            <button className="button primary" type="button" onClick={() => void handleExportCurrent()}><Download size={17} /> Export Current World</button>
            <button className="button" type="button" onClick={() => void handleExportAll()}><Download size={17} /> Download All Worlds</button>
            <button className="button ghost" type="button" onClick={() => fileRef.current?.click()}><Upload size={17} /> Import World JSON</button>
            <button className="button" type="button" onClick={() => void seedDemo()}><RotateCcw size={17} /> Reset Demo World</button>
            <button className="button danger" type="button" onClick={() => setConfirmDelete(true)}><Trash2 size={17} /> Delete Current World</button>
          </div>
        )}
        {!currentWorld ? (
          <button className="button ghost" type="button" onClick={() => fileRef.current?.click()}><Upload size={17} /> Import World JSON</button>
        ) : null}
        <input ref={fileRef} hidden type="file" accept="application/json,.json" onChange={(event) => void handleImport(event.target.files?.[0])} />
        {message ? <p className="small" style={{ color: "var(--color-green)" }}>{message}</p> : null}
        {error ? <p className="small" style={{ color: "var(--color-danger)" }}>{error}</p> : null}
      </section>
      <section className="panel stack">
        <h2>Local Archive Note</h2>
        <p className="muted">
          Is It Canon? stores worlds in this browser. Export backups regularly if you want to move a
          world to another browser, machine, or archive folder.
        </p>
      </section>
      <ConfirmDialog
        open={confirmDelete}
        title="Delete Current World?"
        body={`This removes ${currentWorld?.name ?? "the current world"} and every record inside it from this browser.`}
        confirmLabel="Delete World"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (currentWorldId) void deleteWorld(currentWorldId);
          setConfirmDelete(false);
          navigate("/worlds");
        }}
      />
    </div>
  );
}

