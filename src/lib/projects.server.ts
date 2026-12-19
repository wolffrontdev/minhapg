import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { PREVIEW_BUCKET, type Project } from "./projects";

// Signed image links are opened by the browser, so they must use the browser-facing backend URL.
function browserUrl(url: string): string {
  const server = process.env["SUPABASE_URL"]?.replace(/\/+$/, "");
  const browser = (import.meta.env["VITE_SUPABASE_URL"] as string | undefined)?.replace(/\/+$/, "");
  return server && browser && url.startsWith(server) ? browser + url.slice(server.length) : url;
}

/** Public list of projects, read as an anonymous visitor (RLS allows reads only). */
export async function fetchProjects(): Promise<Project[]> {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Backend is not configured");
  const sb = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    // Opaque sb_ keys aren't JWTs; send only apikey, not the default Authorization bearer.
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });

  const { data, error } = await sb
    .from("projects")
    .select("id, name, summary, category, version, stack, preview_url, url, repo_url")
    .order("created_at")
    .order("id");
  if (error) {
    console.error("Could not load projects", error);
    throw new Error("Could not load projects");
  }

  const paths = data.flatMap((row) => (row.preview_url ? [row.preview_url] : []));
  const signed = new Map<string, string>();
  if (paths.length > 0) {
    const { data: urls, error: signError } = await sb.storage
      .from(PREVIEW_BUCKET)
      .createSignedUrls(paths, 60 * 60 * 24);
    if (signError) console.error("Could not sign preview images", signError);
    for (const item of urls ?? []) {
      if (item.path && item.signedUrl) signed.set(item.path, browserUrl(item.signedUrl));
    }
  }

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    summary: row.summary,
    category: row.category,
    version: row.version,
    stack: row.stack,
    previewPath: row.preview_url,
    previewUrl: row.preview_url ? (signed.get(row.preview_url) ?? null) : null,
    url: row.url,
    repoUrl: row.repo_url,
  }));
}
