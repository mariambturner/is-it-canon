import { Save } from "lucide-react";
import { useMemo, useState } from "react";
import { ContradictionCard } from "../components/Cards";
import { EmptyState } from "../components/EmptyState";
import { prettyStatus } from "../components/StatusBadge";
import { useArchive } from "../data/ArchiveContext";
import { contradictionStatuses, severityLevels, type ContradictionStatus, type Severity } from "../data/schema";

export function ContradictionsPage() {
  const { currentWorld, worldContradictions, worldClaims, upsertContradiction } = useArchive();
  const [statusFilter, setStatusFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    return worldContradictions.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (severityFilter && item.severity !== severityFilter) return false;
      return true;
    });
  }, [worldContradictions, statusFilter, severityFilter]);

  if (!currentWorld) return <EmptyState title="No world open">Choose a world before reviewing contradictions.</EmptyState>;

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1>Contradictions</h1>
          <p className="lede">Possible conflicts are review items, not final judgments. Mark the story's intention here.</p>
        </div>
      </div>
      <section className="panel stack">
        <div className="filter-row">
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">All statuses</option>
            {contradictionStatuses.map((status) => <option key={status} value={status}>{prettyStatus(status)}</option>)}
          </select>
          <select value={severityFilter} onChange={(event) => setSeverityFilter(event.target.value)}>
            <option value="">All severities</option>
            {severityLevels.map((severity) => <option key={severity} value={severity}>{prettyStatus(severity)}</option>)}
          </select>
        </div>
        {filtered.length === 0 ? (
          <EmptyState title="No contradictions found">The archive is quiet for this filter.</EmptyState>
        ) : (
          filtered.map((contradiction) => {
            const claimA = worldClaims.find((claim) => claim.id === contradiction.claimAId);
            const claimB = worldClaims.find((claim) => claim.id === contradiction.claimBId);
            return (
              <div className="panel stack" key={contradiction.id}>
                <ContradictionCard contradiction={contradiction} claimA={claimA} claimB={claimB} />
                <div className="form-grid">
                  <label className="field">
                    <span>Status</span>
                    <select
                      value={contradiction.status}
                      onChange={(event) => void upsertContradiction({ ...contradiction, status: event.target.value as ContradictionStatus })}
                    >
                      {contradictionStatuses.map((status) => <option key={status} value={status}>{prettyStatus(status)}</option>)}
                    </select>
                  </label>
                  <label className="field">
                    <span>Severity</span>
                    <select
                      value={contradiction.severity}
                      onChange={(event) => void upsertContradiction({ ...contradiction, severity: event.target.value as Severity })}
                    >
                      {severityLevels.map((severity) => <option key={severity} value={severity}>{prettyStatus(severity)}</option>)}
                    </select>
                  </label>
                </div>
                <label className="field">
                  <span>Resolution Notes</span>
                  <textarea
                    value={notes[contradiction.id] ?? contradiction.resolutionNotes ?? ""}
                    onChange={(event) => setNotes({ ...notes, [contradiction.id]: event.target.value })}
                  />
                </label>
                <button
                  className="button"
                  type="button"
                  onClick={() => void upsertContradiction({ ...contradiction, resolutionNotes: notes[contradiction.id] ?? contradiction.resolutionNotes })}
                >
                  <Save size={16} /> Save Notes
                </button>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}

