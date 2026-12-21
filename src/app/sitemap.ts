import { siteUrl } from "@/lib/share-metadata";
import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { PAPO_DE_MULHER_CATEGORIES, THEME_GROUPS } from "@/lib/theme-groups";

export const dynamic = "force-dynamic";
type Row = { id: string; slug?: string; updated_at?: string; created_at?: string; last_reviewed_at?: string; category?: string };
type Link = { content_id: string; tag_id: string; created_at: string };

function latest(...dates: (string | undefined)[]) {
  const times = dates.map(d => Date.parse(d || "")).filter(t => t <= Date.now());
  return times.length ? new Date(Math.max(...times)) : undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Use only anonymous public rows, even when an editor requests the sitemap.
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  async function rows<T>(table: string, fields: string) {
    const result: T[] = [];
    for (;;) {
      const { data, error } = await db.from(table).select(fields).order("id").range(result.length, result.length + 499);
      if (error) throw new Error(table + ": " + error.message);
      result.push(...(data as unknown as T[]));
      if (data.length < 500) return result;
    }
  }
  const [journal, products, quotes, drops, summaries, tags, links] = await Promise.all([
    rows<Row>("journal", "id,slug,category,last_reviewed_at,created_at,updated_at"),
    rows<Row>("products", "id,created_at,updated_at"), rows<Row>("quotes", "id,created_at,updated_at"),
    rows<Row>("drops", "id,created_at,updated_at"),
    rows<{content_id:string; updated_at:string}>("content_summaries", "id,content_id,updated_at"),
    rows<{id:string; slug:string}>("tags", "id,slug"),
    rows<Link>("content_tags", "id,content_id,tag_id,created_at"),
  ]);
  const result: MetadataRoute.Sitemap = [];
  function add(path: string, date?: Date) {
    result.push({ url: siteUrl + path, ...(date && { lastModified: date }) });
  }
  const summaryDates = new Map(summaries.map(s => [s.content_id, s.updated_at]));
  // A publicação é a primeira alteração comprovada. Edições e resumos têm precedência pela data.
  const modified = (r: Row) => latest(r.updated_at, r.created_at, r.last_reviewed_at, summaryDates.get(r.id))?.toISOString();
  const review = (r: Row) => r.category === "Estudei para te explicar";
  const posts = journal.filter(r => !review(r));
  const reviews = journal.filter(review);
  for (const [path, items] of Object.entries({blog: posts, resenhas: reviews, vitrine: products, pilulas: quotes, drops})) {
    add("/" + path, latest(...items.map(modified)));
    if (path === "drops") continue;
    for (const row of items) {
      const key = path === "blog" ? row.slug : row.id;
      if (!key) throw new Error("Post sem endereço: " + row.id);
      add("/" + path + "/" + key, latest(modified(row)));
    }
  }
  add("/", latest(...[...journal, ...products, ...quotes].map(modified)));
  // Revisão das páginas estáticas e dos metadados nesta entrega (Git).
  for (const path of ["/sobre", "/comece-por-aqui", "/me-ajuda-a-escolher", "/minha-rotina"]) {
    add(path, new Date("2026-12-19"));
  }
  add("/temas", latest(...links.map(l => l.created_at)));
  for (const group of THEME_GROUPS) {
    const ids = new Set(tags.filter(t => group.tagSlugs.includes(t.slug)).map(t => t.id));
    const eligible = group.onlyPapoDeMulher ? journal.filter(r => PAPO_DE_MULHER_CATEGORIES.includes(r.category || "")) : [...journal, ...products];
    const byId = new Map(eligible.map(r => [r.id, modified(r)]));
    const dates = links.filter(l => ids.has(l.tag_id) && byId.has(l.content_id))
      .flatMap(l => [l.created_at, byId.get(l.content_id)]);
    add("/temas/" + group.slug, latest(...dates));
  }
  return result;
}
