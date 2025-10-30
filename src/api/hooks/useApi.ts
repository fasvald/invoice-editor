import { useContext } from "react";

import { ApiContext } from "../context.ts";

import type { Client } from "../gen/client.d";

export const useApi = (): Client => {
  const { client } = useContext(ApiContext);

  if (!client) {
    throw new Error("A client API must be defined");
  }

  return client;
};
