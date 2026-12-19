import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

import { PREVIEW_BUCKET, projectInput } from "./projects";
import { fetchProjects } from "./projects.server";

export const listProjects = createServerFn({ method: "GET" }).handler(async () => fetchProjects());

async function isAdmin(supabase: SupabaseClient<Database>, userId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) {
    console.error("Role check failed", error);
    return false;
  }
  return data === true;
}

/** Whether the signed-in account may manage projects. Only shapes the screen; writes re-check. */
export const getIsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => isAdmin(context.supabase, context.userId));

export const saveProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => projectInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if (!(await isAdmin(supabase, userId))) throw new Error("Forbidden");

    const row = {
      name: data.name,
      summary: data.summary,
      category: data.category,
      version: data.version,
      stack: data.stack,
      url: data.url,
      repo_url: data.repoUrl,
      preview_url: data.previewPath,
    };

    if (data.id === undefined) {
      const { data: created, error } = await supabase
        .from("projects")
        .insert(row)
        .select("id")
        .single();
      if (error) {
        console.error("Could not create project", error);
        throw new Error("Could not create project");
      }
      return { id: created.id };
    }

    const { data: before } = await supabase
      .from("projects")
      .select("preview_url")
      .eq("id", data.id)
      .maybeSingle();
    const { data: updated, error } = await supabase
      .from("projects")
      .update({ ...row, updated_at: new Date().toISOString() })
      .eq("id", data.id)
      .select("id")
      .maybeSingle();
    if (error || !updated) {
      console.error("Could not update project", error);
      throw new Error("Could not update project");
    }
    if (before?.preview_url && before.preview_url !== data.previewPath) {
      await supabase.storage.from(PREVIEW_BUCKET).remove([before.preview_url]);
    }
    return { id: updated.id };
  });

export const deleteProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if (!(await isAdmin(supabase, userId))) throw new Error("Forbidden");

    const { data: removed, error } = await supabase
      .from("projects")
      .delete()
      .eq("id", data.id)
      .select("preview_url")
      .maybeSingle();
    if (error) {
      console.error("Could not delete project", error);
      throw new Error("Could not delete project");
    }
    if (removed?.preview_url) {
      await supabase.storage.from(PREVIEW_BUCKET).remove([removed.preview_url]);
    }
    return { ok: true };
  });
