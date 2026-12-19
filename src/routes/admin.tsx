import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AccountControls, SignInButtons } from "@/integrations/auth/auth-controls";
import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";
import { site } from "@/content/site";
import {
  PREVIEW_BUCKET,
  PREVIEW_MAX_BYTES,
  PREVIEW_TYPES,
  projectInput,
  projectsQueryOptions,
  type Project,
} from "@/lib/projects";
import { deleteProject, getIsAdmin, saveProject } from "@/lib/projects.functions";

export const Route = createFileRoute("/admin")({
  validateSearch: (s: Record<string, unknown>): { error?: string; error_description?: string } => {
    const error = s["error"];
    const description = s["error_description"];
    return {
      ...(typeof error === "string" ? { error } : {}),
      ...(typeof description === "string" ? { error_description: description } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Painel — Wolfdev" },
      { name: "description", content: "Área reservada para gerenciar os projetos da página." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

const LOCALE = "pt-BR";

function AdminPage() {
  const search = Route.useSearch();
  const { data: session, isPending } = lovable.auth.useSession();
  const checkAdmin = useServerFn(getIsAdmin);
  const admin = useQuery({
    queryKey: ["is-admin", session?.user.id],
    queryFn: () => checkAdmin(),
    enabled: !!session,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div>
            <p className="label-caps text-olive">Área reservada</p>
            <h1 className="mt-2 font-display text-lg tracking-[0.12em] uppercase">
              {site.name} · Painel
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/" className="label-caps text-muted-foreground hover:text-foreground">
              Ver página
            </Link>
            <AccountControls locale={LOCALE} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        {search.error ? (
          <Notice title="A entrada não foi concluída">
            {search.error === "access_denied"
              ? "Esta conta não tem permissão para entrar aqui."
              : (search.error_description ?? "Tente entrar de novo.")}
          </Notice>
        ) : null}

        {!session ? (
          isPending ? (
            <p className="text-sm text-muted-foreground">Carregando…</p>
          ) : (
            <section className="max-w-md">
              <h2 className="font-display text-sm tracking-[0.2em] uppercase">Entrar</h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Esta área é só do dono da página. Entre com a sua conta para cadastrar e editar os
                projetos.
              </p>
              <SignInButtons
                locale={LOCALE}
                callbackURL="/admin"
                errorCallbackURL="/admin"
                showSignUp={false}
                className="mt-8 flex flex-wrap items-center gap-3"
              />
            </section>
          )
        ) : admin.isPending ? (
          <p className="text-sm text-muted-foreground">Carregando…</p>
        ) : admin.isError ? (
          <Notice title="Não foi possível conferir o acesso">
            Recarregue a página para tentar de novo.
          </Notice>
        ) : admin.data ? (
          <Manager />
        ) : (
          <Notice title="Sem acesso">
            Esta conta não pode gerenciar os projetos. Saia e entre com a conta do dono da página.
          </Notice>
        )}
      </main>
    </div>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="alert" className="mb-8 max-w-md border border-border bg-card p-6">
      <h2 className="font-display text-sm tracking-[0.2em] uppercase">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}

type FormState = {
  id: string | undefined;
  name: string;
  summary: string;
  category: string;
  version: string;
  stack: string;
  url: string;
  repoUrl: string;
  previewPath: string | null;
  previewUrl: string | null;
};

const emptyForm: FormState = {
  id: undefined,
  name: "",
  summary: "",
  category: "",
  version: "",
  stack: "",
  url: "",
  repoUrl: "",
  previewPath: null,
  previewUrl: null,
};

function Manager() {
  const queryClient = useQueryClient();
  const projects = useQuery(projectsQueryOptions());
  const save = useServerFn(saveProject);
  const remove = useServerFn(deleteProject);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Project | null>(null);

  const resetForm = () => {
    setForm(emptyForm);
    setFile(null);
    setFileKey((k) => k + 1);
    setFormError(null);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = projectInput.safeParse({
        ...(form.id ? { id: form.id } : {}),
        name: form.name,
        summary: form.summary,
        category: form.category,
        version: form.version,
        stack: form.stack
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        url: form.url.trim() || null,
        repoUrl: form.repoUrl.trim() || null,
        previewPath: form.previewPath,
      });
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? "Confira os campos.");
      }
      let previewPath = parsed.data.previewPath;
      if (file) {
        const ext = PREVIEW_TYPES[file.type];
        if (!ext) throw new Error("A imagem precisa ser PNG, JPG ou WebP.");
        if (file.size > PREVIEW_MAX_BYTES) throw new Error("A imagem precisa ter até 5 MB.");
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from(PREVIEW_BUCKET)
          .upload(path, file, { contentType: file.type });
        if (error) throw new Error("Não foi possível enviar a imagem. Tente de novo.");
        previewPath = path;
      }
      try {
        await save({ data: { ...parsed.data, previewPath } });
      } catch {
        throw new Error("Não foi possível salvar o projeto. Tente de novo.");
      }
      return parsed.data.name;
    },
    onMutate: () => {
      setFormError(null);
      setSaved(null);
    },
    onSuccess: async (name) => {
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      setSaved(`Projeto "${name}" salvo. Ele já aparece na página.`);
      resetForm();
    },
    onError: (error) => setFormError(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: async (_d, id) => {
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      if (form.id === id) resetForm();
      setToDelete(null);
    },
    onError: () => {
      setToDelete(null);
      setFormError("Não foi possível apagar o projeto. Tente de novo.");
    },
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    saveMutation.mutate();
  };

  const set = (key: keyof FormState) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const edit = (p: Project) => {
    setSaved(null);
    setFormError(null);
    setFile(null);
    setFileKey((k) => k + 1);
    setForm({
      id: p.id,
      name: p.name,
      summary: p.summary,
      category: p.category,
      version: p.version,
      stack: p.stack.join(", "),
      url: p.url ?? "",
      repoUrl: p.repoUrl ?? "",
      previewPath: p.previewPath,
      previewUrl: p.previewUrl,
    });
    document.getElementById("form-projeto")?.scrollIntoView({ block: "start" });
  };

  return (
    <div className="grid gap-14 lg:grid-cols-[1fr_1.1fr]">
      <section id="form-projeto" className="scroll-mt-6">
        <h2 className="font-display text-sm tracking-[0.2em] uppercase">
          {form.id ? "Editar projeto" : "Novo projeto"}
        </h2>
        <form onSubmit={onSubmit} className="mt-8 space-y-6" noValidate>
          <Field id="name" label="Nome" value={form.name} onChange={set("name")} required />
          <div className="space-y-2">
            <Label htmlFor="summary">Frase do projeto</Label>
            <Textarea
              id="summary"
              rows={3}
              maxLength={300}
              value={form.summary}
              onChange={(e) => set("summary")(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field
              id="category"
              label="Tipo"
              placeholder="Aplicação web"
              value={form.category}
              onChange={set("category")}
            />
            <Field
              id="version"
              label="Versão do pré-release"
              placeholder="v0.3.0-beta"
              value={form.version}
              onChange={set("version")}
            />
          </div>
          <Field
            id="stack"
            label="Tecnologias (separadas por vírgula)"
            placeholder="React, TypeScript"
            value={form.stack}
            onChange={set("stack")}
          />
          <Field
            id="url"
            label="Link do pré-release"
            placeholder="https://"
            type="url"
            value={form.url}
            onChange={set("url")}
          />
          <Field
            id="repoUrl"
            label="Link do código"
            placeholder="https://github.com/"
            type="url"
            value={form.repoUrl}
            onChange={set("repoUrl")}
          />
          <div className="space-y-2">
            <Label htmlFor="preview">Imagem de prévia (PNG, JPG ou WebP, até 5 MB)</Label>
            {form.previewUrl && !file ? (
              <div className="flex items-center gap-4">
                <img
                  src={form.previewUrl}
                  alt="Prévia atual"
                  className="h-16 w-24 border border-border object-cover object-top"
                />
                <button
                  type="button"
                  className="label-caps text-muted-foreground hover:text-foreground"
                  onClick={() => setForm((f) => ({ ...f, previewPath: null, previewUrl: null }))}
                >
                  Remover imagem
                </button>
              </div>
            ) : null}
            <Input
              key={fileKey}
              id="preview"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>

          {formError ? (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          ) : null}
          {saved ? (
            <p role="status" className="text-sm text-olive">
              {saved}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-4">
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="label-caps border border-primary bg-primary px-7 py-4 text-primary-foreground transition-colors hover:bg-transparent hover:text-primary disabled:opacity-50"
            >
              {saveMutation.isPending
                ? "Salvando…"
                : form.id
                  ? "Salvar alterações"
                  : "Criar projeto"}
            </button>
            {form.id ? (
              <button
                type="button"
                onClick={resetForm}
                className="label-caps border border-input px-7 py-4 transition-colors hover:border-primary"
              >
                Cancelar
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section>
        <h2 className="font-display text-sm tracking-[0.2em] uppercase">Projetos na página</h2>
        {projects.isPending ? (
          <p className="mt-8 text-sm text-muted-foreground">Carregando…</p>
        ) : projects.isError ? (
          <p role="alert" className="mt-8 text-sm text-destructive">
            Não foi possível carregar os projetos. Recarregue a página.
          </p>
        ) : projects.data.length === 0 ? (
          <p className="mt-8 text-sm text-muted-foreground">
            Nenhum projeto ainda. Crie o primeiro no formulário.
          </p>
        ) : (
          <ul className="mt-8 divide-y divide-border border-y border-border">
            {projects.data.map((p) => (
              <li
                key={p.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-5"
              >
                <div className="min-w-0">
                  <p className="truncate font-display text-sm tracking-[0.12em] uppercase">
                    {p.name}
                  </p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {[p.category, p.version].filter(Boolean).join(" · ") || "Sem tipo e versão"}
                  </p>
                </div>
                <div className="flex shrink-0 gap-4">
                  <button
                    type="button"
                    onClick={() => edit(p)}
                    aria-label={`Editar ${p.name}`}
                    className="label-caps text-foreground hover:text-primary"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(p)}
                    aria-label={`Apagar ${p.name}`}
                    className="label-caps text-destructive hover:opacity-80"
                  >
                    Apagar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar "{toDelete?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>
              O cartão sai da página e não dá para desfazer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteMutation.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (toDelete) deleteMutation.mutate(toDelete.id);
              }}
            >
              Apagar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        required={required}
        {...(placeholder ? { placeholder } : {})}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
