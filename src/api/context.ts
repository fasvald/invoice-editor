import { createContext } from "react";

import type { Client } from "./gen/client";

export interface ApiContextState {
  client: Client | null;
}

export const ApiContext = createContext<ApiContextState>({
  client: null,
});
