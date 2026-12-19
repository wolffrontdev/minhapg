import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import heroAsset from "@/assets/hero-peak.jpg.asset.json";
import heroVideoAsset from "@/assets/mountain-loop.mp4.asset.json";
import logoAsset from "@/assets/wolf-logo.png.asset.json";
import { contacts, pillars, site } from "@/content/site";
import { lovable } from "@/integrations/lovable-client";
import { projectsQueryOptions, type Project } from "@/lib/projects";

// No og:image here: the hero is a relative asset URL, so hosting supplies the preview.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Wolfdev — Projetos de desenvolvimento" },
      {
        name: "description",
        content:
          "Portfólio Wolfdev: projetos em pré-release, feitos com disciplina, foco e evolução.",
      },
      { property: "og:title", content: "Wolfdev — Projetos de desenvolvimento" },
      {
        property: "og:description",
        content:
          "Portfólio Wolfdev: projetos em pré-release, feitos com disciplina, foco e evolução.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => {
    return context.queryClient.ensureQueryData(projectsQueryOptions()).then(() => undefined);
  },
  component: Index,
  errorComponent: IndexError,
  notFoundComponent: () => <IndexMessage text="Esta página não existe." />,
});

function IndexMessage({ text }: { text: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
      <div>
        <p className="text-sm text-muted-foreground">{text}</p>
        <a href="/" className="label-caps mt-6 inline-block border border-input px-7 py-4">
          Recarregar
        </a>
      </div>
    </div>
  );
}

function IndexError({ error }: ErrorComponentProps) {
  console.error(error);
  return <IndexMessage text="A página não carregou. Tente de novo em instantes." />;
}

const nav = [
  { label: "Início", href: "#inicio" },
  { label: "Sobre", href: "#sobre" },
  { label: "Projetos", href: "#projetos" },
  { label: "Contato", href: "#contato" },
];

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main>
        <Hero />
        <About />
        <Projects />
        <Contact />
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <span className="label-caps text-muted-foreground">© 2026 {site.name}</span>
          <span className="label-caps text-silver-dim">{site.motto.join(" · ")}</span>
        </div>
      </footer>
    </div>
  );
}

function Header() {
  const { data: session } = lovable.auth.useSession();
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <a href="#inicio" className="flex shrink-0 items-center gap-3" aria-label={site.name}>
          <img
            src={logoAsset.url}
            alt=""
            width={36}
            height={36}
            className="size-9 mix-blend-screen"
          />
          <span className="font-display text-xs tracking-[0.3em] uppercase">{site.name}</span>
        </a>
        <nav aria-label="Principal" className="flex items-center gap-4 sm:gap-10">
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="label-caps hidden text-muted-foreground transition-colors hover:text-foreground sm:inline"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#projetos"
            className="label-caps text-muted-foreground transition-colors hover:text-foreground sm:hidden"
          >
            Projetos
          </a>
          {session ? (
            <Link to="/admin" className="label-caps text-olive transition-colors hover:text-foreground">
              Painel
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section
      id="inicio"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden"
    >
      <img
        src={heroAsset.url}
        alt="Silhueta de uma pessoa no topo de uma montanha sob nuvens escuras"
        fetchPriority="high"
        className="absolute inset-0 -z-20 size-full object-cover object-right"
      />
      {/* Muted looping version of the same shot; the photo stays underneath as poster and for reduced motion. */}
      <video
        src={heroVideoAsset.url}
        poster={heroAsset.url}
        autoPlay
        muted
        loop
        playsInline
        aria-hidden
        tabIndex={-1}
        className="absolute inset-0 -z-20 size-full object-cover object-right motion-reduce:hidden"
      />
      <img
        src={logoAsset.url}
        alt=""
        aria-hidden
        className="absolute top-1/2 right-[-10%] -z-10 hidden w-[58vw] max-w-3xl -translate-y-[58%] opacity-25 mix-blend-screen md:block"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-background via-background/85 to-background/40 md:via-background/70 md:to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-background to-transparent" />

      <div className="mx-auto w-full max-w-6xl px-6 pt-24 pb-20">
        <p className="label-caps text-olive">Portfólio de desenvolvimento</p>
        <h1 className="mt-6 font-display text-4xl leading-[1.15] tracking-[0.08em] uppercase sm:text-6xl lg:text-7xl">
          {site.motto.map((word) => (
            <span key={word} className="block text-silver">
              {word}
            </span>
          ))}
        </h1>
        <div className="mt-8 h-px w-10 bg-olive" />
        <p className="label-caps mt-6 max-w-xs leading-relaxed text-foreground">{site.tagline}</p>
        <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
          {site.intro}
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <a
            href="#projetos"
            className="label-caps border border-primary bg-primary px-7 py-4 text-primary-foreground transition-colors hover:bg-transparent hover:text-primary"
          >
            Ver projetos
          </a>
          <a
            href="#contato"
            className="label-caps border border-input px-7 py-4 text-foreground transition-colors hover:border-primary"
          >
            Contato
          </a>
        </div>
      </div>
    </section>
  );
}

function SectionHeading({ index, label, title }: { index: string; label: string; title: string }) {
  return (
    <div>
      <p className="label-caps text-olive">
        {index} — {label}
      </p>
      <h2 className="mt-4 font-display text-2xl tracking-[0.08em] text-silver uppercase sm:text-4xl">
        {title}
      </h2>
    </div>
  );
}

function About() {
  return (
    <section id="sobre" className="border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-14 px-6 py-24 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <SectionHeading index="01" label="Sobre" title="Quem está por trás" />
          <p className="mt-8 max-w-md text-base leading-relaxed text-muted-foreground">
            {site.about}
          </p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {site.stack.map((tech) => (
              <li
                key={tech}
                className="border border-border px-3 py-1.5 font-mono text-xs text-muted-foreground"
              >
                {tech}
              </li>
            ))}
          </ul>
        </div>
        <ol className="divide-y divide-border border-y border-border">
          {pillars.map((pillar, i) => (
            <li key={pillar.title} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-4 py-7">
              <span className="font-mono text-xs text-silver-dim">0{i + 1}</span>
              <div>
                <h3 className="font-display text-sm tracking-[0.2em] uppercase">{pillar.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pillar.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function ProjectPreview({ project }: { project: Project }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-background">
      <div className="flex h-7 items-center gap-1.5 border-b border-border px-3" aria-hidden>
        <span className="size-1.5 rounded-full bg-silver-dim" />
        <span className="size-1.5 rounded-full bg-silver-dim/60" />
        <span className="size-1.5 rounded-full bg-silver-dim/30" />
      </div>
      {project.previewUrl ? (
        <img
          src={project.previewUrl}
          alt={`Prévia da página ${project.name}`}
          loading="lazy"
          className="h-[calc(100%-1.75rem)] w-full object-cover object-top grayscale transition duration-500 group-hover:grayscale-0"
        />
      ) : (
        <div className="flex h-[calc(100%-1.75rem)] flex-col items-center justify-center gap-3">
          <img
            src={logoAsset.url}
            alt=""
            loading="lazy"
            className="size-16 opacity-25 mix-blend-screen"
          />
          <span className="label-caps text-silver-dim">Prévia em breve</span>
        </div>
      )}
      <span className="label-caps absolute right-3 bottom-3 border border-olive bg-background/80 px-2.5 py-1.5 text-foreground">
        {["Pré-release", project.version].filter(Boolean).join(" · ")}
      </span>
    </div>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article className="group flex flex-col bg-card transition-colors hover:bg-accent">
      <ProjectPreview project={project} />
      <div className="flex flex-1 flex-col p-8">
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-xs text-silver-dim">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="label-caps text-muted-foreground">{project.category}</span>
        </div>
        <h3 className="mt-8 font-display text-lg tracking-[0.12em] uppercase">{project.name}</h3>
        <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
          {project.summary}
        </p>
        <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-1">
          {project.stack.map((tech) => (
            <li key={tech} className="font-mono text-xs text-olive">
              {tech}
            </li>
          ))}
        </ul>
        {(project.url ?? project.repoUrl) ? (
          <div className="mt-8 flex flex-wrap gap-6 border-t border-border pt-5">
            {project.url ? (
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="label-caps inline-flex items-center gap-2 text-foreground hover:text-primary"
              >
                Ver pré-release <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            ) : null}
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="label-caps inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"
              >
                Código <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

function Projects() {
  const { data: projects } = useSuspenseQuery(projectsQueryOptions());
  return (
    <section id="projetos" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading index="02" label="Projetos" title="Em pré-release" />
          <span className="label-caps text-muted-foreground">
            {String(projects.length).padStart(2, "0")} projetos
          </span>
        </div>
        <div className="mt-14 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contato" className="border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-14 px-6 py-24 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <SectionHeading index="03" label="Contato" title="Vamos conversar" />
          <p className="mt-8 max-w-md text-base leading-relaxed text-muted-foreground">
            Tem uma ideia, uma vaga ou quer trocar código? Me encontre no GitHub.
          </p>
        </div>
        <ul className="divide-y divide-border border-y border-border">
          {contacts.map((contact) => (
            <li key={contact.label}>
              <a
                href={contact.href}
                target="_blank"
                rel="noreferrer"
                className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-7"
              >
                <span className="min-w-0">
                  <span className="label-caps block text-silver-dim">{contact.label}</span>
                  <span className="mt-2 block truncate text-lg text-foreground">
                    {contact.value}
                  </span>
                </span>
                <ArrowUpRight
                  className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-foreground"
                  aria-hidden
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
