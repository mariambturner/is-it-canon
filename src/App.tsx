import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { CanonCheckPage } from "./routes/CanonCheckPage";
import { ClaimDetailPage } from "./routes/ClaimDetailPage";
import { ClaimLibraryPage } from "./routes/ClaimLibraryPage";
import { ContradictionsPage } from "./routes/ContradictionsPage";
import { EntityDetailPage } from "./routes/EntityDetailPage";
import { EntityLibraryPage } from "./routes/EntityLibraryPage";
import { GraphPage } from "./routes/GraphPage";
import { LandingPage } from "./routes/LandingPage";
import { SettingsPage } from "./routes/SettingsPage";
import { SourceDetailPage } from "./routes/SourceDetailPage";
import { SourceLibraryPage } from "./routes/SourceLibraryPage";
import { TimelinePage } from "./routes/TimelinePage";
import { WorldHomePage } from "./routes/WorldHomePage";
import { WorldsPage } from "./routes/WorldsPage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/worlds" element={<WorldsPage />} />
        <Route path="/worlds/:worldId" element={<WorldHomePage />} />
        <Route path="/entities" element={<EntityLibraryPage />} />
        <Route path="/entities/:entityId" element={<EntityDetailPage />} />
        <Route path="/sources" element={<SourceLibraryPage />} />
        <Route path="/sources/:sourceId" element={<SourceDetailPage />} />
        <Route path="/claims" element={<ClaimLibraryPage />} />
        <Route path="/claims/:claimId" element={<ClaimDetailPage />} />
        <Route path="/canon-check" element={<CanonCheckPage />} />
        <Route path="/contradictions" element={<ContradictionsPage />} />
        <Route path="/graph" element={<GraphPage />} />
        <Route path="/timeline" element={<TimelinePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

