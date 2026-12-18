// All editable page content lives here: name, texts, projects and contact links.

export type Project = {
  name: string;
  summary: string;
  category: string;
  /** Pre-release label shown on the card, such as "v0.3.0-beta". */
  version: string;
  stack: string[];
  /** Screenshot of the pre-release page. Leave out until there is a real one. */
  preview?: string;
  /** Link to the pre-release page. Leave out until there is a real link. */
  url?: string;
  /** Source code. Leave out until there is a real link. */
  repo?: string;
};

export const site = {
  name: "Wolfdev",
  motto: ["Disciplina", "Foco", "Evolução"],
  tagline: "Mais que código, um estilo de trabalho.",
  intro:
    "Um espaço para mostrar o que estou construindo: cada projeto aparece aqui em pré-release, antes do lançamento.",
  about:
    "Sou desenvolvedor e trato cada projeto como treino: constância todos os dias, atenção ao detalhe e a vontade de entregar melhor do que ontem. Aqui ficam os trabalhos que mostram esse caminho.",
  stack: ["TypeScript", "React", "Node.js", "PostgreSQL", "Tailwind CSS", "Docker"],
};

export const pillars = [
  {
    title: "Disciplina",
    text: "Código limpo, versionado e testado. O básico bem feito, sempre.",
  },
  {
    title: "Foco",
    text: "Um problema por vez, resolvido até o fim, sem atalhos que viram dívida.",
  },
  {
    title: "Evolução",
    text: "Cada projeto ensina algo que entra no próximo. Nada fica parado.",
  },
];

export const projects: Project[] = [
  {
    name: "Alcateia",
    summary: "Painel para times pequenos acompanharem tarefas, prazos e entregas em um só lugar.",
    category: "Aplicação web",
    version: "v0.4.0-beta",
    stack: ["React", "TypeScript", "PostgreSQL"],
  },
  {
    name: "Rastro",
    summary: "Registro de hábitos e treinos com gráficos de constância semana a semana.",
    category: "Aplicativo",
    version: "v0.2.1-alpha",
    stack: ["React Native", "Expo", "SQLite"],
  },
  {
    name: "Uivo",
    summary: "Serviço de avisos que dispara alertas quando um site sai do ar ou fica lento.",
    category: "Ferramenta",
    version: "v0.9.0-rc",
    stack: ["Node.js", "Redis", "Docker"],
  },
  {
    name: "Presa",
    summary: "Extensão de navegador que bloqueia distrações durante blocos de foco.",
    category: "Extensão",
    version: "v0.3.0-beta",
    stack: ["TypeScript", "Chrome API"],
  },
  {
    name: "Trilha",
    summary: "Gerador de documentação a partir de comentários no código, pronto para publicar.",
    category: "Linha de comando",
    version: "v0.1.5-alpha",
    stack: ["Go", "Markdown"],
  },
  {
    name: "Matilha UI",
    summary: "Conjunto de componentes escuros e minimalistas usado nos meus próprios projetos.",
    category: "Biblioteca",
    version: "v0.6.0-beta",
    stack: ["React", "Tailwind CSS", "Storybook"],
  },
];

// Placeholder until the real GitHub link arrives.
export const contacts = [
  { label: "GitHub", value: "github.com/seu-usuario", href: "https://github.com/" },
];
