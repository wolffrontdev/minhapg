import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import { listProjects } from "./projects.functions";

/** A project card as the pages render it. */
export type Project = {
  id: string;
  name: string;
  summary: string;
  category: string;
  /** Pre-release label shown on the card, such as "v0.3.0-beta". */
  version: string;
  stack: string[];
  /** File of the preview image in storage, kept so the admin form can replace it. */
  previewPath: string | null;
  /** Temporary address of the preview image, for the browser. */
  previewUrl: string | null;
  url: string | null;
  repoUrl: string | null;
};

export const PREVIEW_BUCKET = "project-previews";
export const PREVIEW_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
export const PREVIEW_MAX_BYTES = 5 * 1024 * 1024;

// Only http(s) links: anything else (javascript:, data:) must never reach an href.
const link = z
  .string()
  .trim()
  .max(500)
  .refine((v) => /^https?:\/\/\S+$/i.test(v), "Use um link começando com http:// ou https://")
  .nullable();

export const projectInput = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1, "Informe o nome").max(80),
  summary: z.string().trim().min(1, "Informe a frase do projeto").max(300),
  category: z.string().trim().max(40),
  version: z.string().trim().max(30),
  stack: z.array(z.string().trim().min(1).max(30)).max(12),
  url: link,
  repoUrl: link,
  previewPath: z
    .string()
    .regex(/^[a-f0-9-]{36}\.(png|jpg|webp)$/)
    .nullable(),
});
export type ProjectInput = z.infer<typeof projectInput>;

export const projectsQueryOptions = () =>
  queryOptions({ queryKey: ["projects"], queryFn: () => listProjects() });
