import { StrictMode } from "react";

import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { ApiProvider } from "@/api/index.ts";

import { App } from "./App.tsx";

import "bootstrap/dist/css/bootstrap.min.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ApiProvider
      url="https://jean-test-api.herokuapp.com/"
      token="7d41ec98-11c0-4beb-86a9-10fbfc2bfc58"
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ApiProvider>
  </StrictMode>
);
