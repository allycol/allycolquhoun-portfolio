import raw from '@/content/projects.json';
import { META } from '@/content/meta';

export type Img = { src: string; width: number; height: number; cutout?: boolean };
export type Block =
  | { type: 'heading'; text: string }
  | { type: 'text'; text: string }
  /** `aside` sits the image to the right of the section text it follows;
      `fill` lets it grow to half the page width; `cutout` drops the panel behind a transparent image. */
  | ({ type: 'image'; aside?: boolean; fill?: boolean; cutout?: boolean } & Img)
  /** `strip` is a single row that scrolls sideways (see ScrollStrip). */
  | { type: 'gallery'; images: Img[]; columns?: 2 | 3 | 4; strip?: boolean; large?: boolean; tall?: boolean }
  | { type: 'embed'; src: string };

export type Project = {
  slug: string;
  name: string;
  tags: string[];
  summary?: string;
  year: string | null;
  cover: Img;
  blocks: Block[];
  index: number;
};

export const projects: Project[] = (raw as unknown as Omit<Project, 'name' | 'tags' | 'summary' | 'index'>[])
  .map((p, i) => ({
    ...p,
    name: META[p.slug]?.name ?? p.slug,
    tags: META[p.slug]?.tags ?? [],
    summary: META[p.slug]?.summary,
    year: META[p.slug]?.year ?? p.year,
    index: i + 1,
  }));

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const pad = (n: number) => String(n).padStart(2, '0');

/** Groups a project's flat block list into text sections and media rows. */
export type Section =
  | { kind: 'text'; heading?: string; paras: string[]; aside?: Img & { fill?: boolean; cutout?: boolean } }
  | { kind: 'media'; block: Extract<Block, { type: 'image' | 'gallery' | 'embed' }> };

export function toSections(blocks: Block[]): Section[] {
  const out: Section[] = [];
  let cur: Extract<Section, { kind: 'text' }> | null = null;
  for (const b of blocks) {
    if (b.type === 'heading') {
      cur = { kind: 'text', heading: b.text, paras: [] };
      out.push(cur);
    } else if (b.type === 'text') {
      if (!cur) {
        cur = { kind: 'text', paras: [] };
        out.push(cur);
      }
      cur.paras.push(b.text);
    } else if (b.type === 'image' && b.aside && cur) {
      cur.aside = b;
    } else {
      out.push({ kind: 'media', block: b });
      cur = null;
    }
  }
  return out;
}
