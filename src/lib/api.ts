"use client";
import { useCallback, useEffect, useState } from "react";
import { authClient } from "./auth-client";

let cached: { token: string; until: number } | null = null;
export const clearToken = () => { cached = null; };

async function token() {
  if (cached && cached.until > Date.now()) return cached.token;
  const { data } = await authClient.token();
  cached = data?.token ? { token: data.token, until: Date.now() + 10 * 60_000 } : null;
  return cached?.token;
}

/** Fetch from the Express API. `auth` attaches the BetterAuth JWT. */
export async function api<T = { message: string }>(path: string, options: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers["content-type"] = "application/json";
  if (options.auth !== false) {
    const t = await token();
    if (t) headers.authorization = `Bearer ${t}`;
  }
  const res = await fetch(`/backend${path}`, {
    method: options.method || "GET", headers, cache: "no-store",
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  }).catch(() => { throw new Error("Network error. Check your connection and try again."); });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) clearToken();
    throw new Error(data?.message || "The server is not responding. Please try again.");
  }
  return data as T;
}

export function useApi<T>(path: string | null, auth = true) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!path) return;
    let active = true;
    setState((s) => ({ ...s, loading: true, error: undefined }));
    api<T>(path, { auth })
      .then((data) => active && setState({ data, loading: false }))
      .catch((e: Error) => active && setState({ error: e.message, loading: false }));
    return () => { active = false; };
  }, [path, auth, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
