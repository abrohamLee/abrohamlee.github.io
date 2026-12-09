import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';

/**
 * Read one of the YAML data files in src/data at build time.
 * DATA_OVERRIDES names a folder whose files win over src/data (tests use it for sample papers).
 */
export function loadData<T>(name: string): T {
  const override = process.env.DATA_OVERRIDES && path.resolve(process.env.DATA_OVERRIDES, `${name}.yaml`);
  const file = override && existsSync(override) ? override : path.join(process.cwd(), 'src', 'data', `${name}.yaml`);
  return (load(readFileSync(file, 'utf8')) ?? null) as T;
}

type L<T = string> = { en?: T; zh?: T };

export interface Site {
  name: string;
  email: string;
  hero: L;
  about: L;
  questions: L<string[]>;
  contact: L;
  location?: L;
  links: { label: string; href?: string; note?: L; image?: string }[];
}
export interface Section { id: string; en: string; zh: string }
export interface Paper {
  title: string; authors: string[]; year: number; status?: L; summary?: L;
  pdf?: string; code?: string; bibtex?: string; image?: string; hidden?: boolean;
}
export interface Talk { title: string; date: string; venue?: L; slides?: string; video?: string; hidden?: boolean }

export const site = (): Site => loadData<Site>('site');
export const sections = (): Section[] => loadData<Section[]>('sections') ?? [];
export const papers = (): Paper[] => (loadData<Paper[]>('papers') ?? []).filter((p) => !p.hidden);
export const talks = (): Talk[] => (loadData<Talk[]>('talks') ?? []).filter((x) => !x.hidden);
