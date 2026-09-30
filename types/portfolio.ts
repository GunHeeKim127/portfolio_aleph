export type Strength = {
  number: string;
  title: string;
  keyword: string;
  situation: string;
  action: string;
  result: string;
  evidence: string;
  evidenceLink?: string;
};

export type Evidence = {
  number: string;
  category: string;
  title: string;
  description: string;
  type: "text" | "image" | "project";
  result: string;
  image?: string;
  imageAlt?: string;
  tags?: string[];
  projectLink?: string;
};

export type Project = {
  slug: string;
  number: string;
  category: string;
  period: string;
  title: string;
  summary: string;
  description: string;
  stack: string[];
  result: string;
  role: string;
  challenge: string;
  approach: string[];
  implementation: {
    title: string;
    description: string;
  }[];
  flow: string[];
  outcome: string[];
};

export type BugFix = {
  number: string;
  before: string;
  after: string;
};

export type Menu = {
    label: string;
    href: string;
}[]
