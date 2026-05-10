import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { ArchiveProvider } from "./data/ArchiveContext";
import App from "./App";
import "./styles/globals.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <HashRouter>
      <ArchiveProvider>
        <App />
      </ArchiveProvider>
    </HashRouter>
  </React.StrictMode>,
);

