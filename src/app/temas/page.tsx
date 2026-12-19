import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { THEME_GROUPS, PAPO_DE_MULHER_CATEGORIES } from "@/lib/theme-groups";
import type { Tag } from "@/lib/tags";

export const revalidate = 0;

export const metadata = pageMetadata("/temas", "Temas da comunidade", "Escolha por onde começar nossa conversa sobre pele, menopausa, relações, família e recomeços.");

export default async function Temas() {
  const supabase = await createClient();
  const [{ data: tagRows }, { data: linkRows }, { data: journals }, { data: products }] = await Promise.all([
    supabase.from("tags").select("id,name,slug,type"),
    supabase.from("content_tags").select("tag_id,content_id,content_type"),
    supabase.from("journal").select("id,category"),
    supabase.from("products").select("id"),
  ]);

  const tags = (tagRows || []) as Tag[];
  const slugById = new Map(tags.map((tag) => [tag.id, tag.slug]));
  const categories = new Map((journals || []).map(j => [j.id, j.category]));
  const productIds = new Set((products || []).map(p => p.id));
  function totalIn(group: (typeof THEME_GROUPS)[number]) {
    const ids = new Set<string>();
    for (const link of linkRows || []) {
      if (!group.tagSlugs.includes(slugById.get(link.tag_id) || "")) continue;
      const id = link.content_id;
      if (link.content_type === "journal" && categories.has(id)) {
        if (!group.onlyPapoDeMulher || PAPO_DE_MULHER_CATEGORIES.includes(categories.get(id))) ids.add(id);
      } else if (!group.onlyPapoDeMulher && link.content_type === "product" && productIds.has(id)) ids.add(id);
    }
    return ids.size;
  }

  return (
    <main className="site-shell">
      <div className="content-wrap">
        <header className="page-intro">
          <p className="eyebrow">Escolha por onde entrar</p>
          <h1 className="section-title mt-4">O que você quer<br /><em>descobrir hoje?</em></h1>
          <p>Junto tudo que já existe no site por tema e necessidade — nada de conteúdo novo, só um jeito mais rápido de achar o que você precisa.</p>
        </header>

        <div className="intent-grid">
          {THEME_GROUPS.map((group) => {
            const total = totalIn(group);
            return (
              <Link key={group.slug} href={`/temas/${group.slug}`} className="intent-tile">
                <span><span aria-hidden="true">{group.icon}</span> {group.label}</span>
                <strong>{group.subtitle}{total > 0 ? ` · ${total} ${total === 1 ? "achado" : "achados"}` : ""}</strong>
              </Link>
            );
          })}
        </div>

        <div className="section-space text-center">
          <Link href="/me-ajuda-a-escolher" className="ghost-button">Não sabe por onde começar? Me ajuda a escolher →</Link>
        </div>
      </div>
    </main>
  );
}
