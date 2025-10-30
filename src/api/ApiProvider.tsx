import { type JSX, type PropsWithChildren, useMemo } from "react";

import OpenAPIClientAxios from "openapi-client-axios";

import { ApiContext } from "./context.ts";
import definition from "./gen/schema.json";

import type { Client } from "./gen/client";

interface ApiProviderProps {
  url: string;
  token: string;
}

export function ApiProvider({
  url,
  token,
  children,
}: PropsWithChildren<ApiProviderProps>): JSX.Element {
  // There is an issue with this approach (even if it working), it triggering the problem of accessing the ref during render
  // phase, which is kinda violates React rules (https://react.dev/learn/referencing-values-with-refs#best-practices-for-refs)
  const client = useMemo(() => {
    const api = new OpenAPIClientAxios({
      // @ts-expect-error "Intended to use generated schema definition"
      definition,
      withServer: { url },
      axiosConfigDefaults: {
        headers: {
          "X-SESSION": token,
        },
      },
    });

    return api.initSync<Client>();
  }, [url, token]);

  return <ApiContext.Provider value={{ client }}>{children}</ApiContext.Provider>;
}
