"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { JournalPost } from "../types";
import JournalCard from "../ui/JournalCard";
import FilterChipBar from "../ui/FilterChipBar";
import SmartTagFilters, { type SmartTagGroup } from "../ui/SmartTagFilters";
import NewsletterSignup from "../ui/NewsletterSignup";
import HighlightStrip from "../ui/HighlightStrip";
import LoadMoreGrid from "../ui/LoadMoreGrid";
import { pickHighlights } from "@/lib/highlights";

export const PAPO_FILTERS = [
  "Me escolhendo de novo",
  "Corpo em modo surpresa",
  "Pausa sem culpa",
  "Beleza sem tribunal",
  "Rindo para não surtar",
  "Confissões da maturidade",
] as const;

type PapoFilter = (typeof PAPO_FILTERS)[number];
type FilterKey = "all" | `papo:${PapoFilter}`;

function resolvePapoFilter(post: JournalPost): PapoFilter {
  const saved = post.papo_filter?.trim();
  if (PAPO_FILTERS.includes(saved as PapoFilter)) return saved as PapoFilter;
  if (post.category === "Confissões de Madrugada") return "Confissões da maturidade";
  if (post.category === "Sobrevivendo com Humor") return "Rindo para não surtar";
  return "Confissões da maturidade";
}

const filterCopy: Record<PapoFilter, string> = {
  "Me escolhendo de novo": "Recomeços, escolhas adultas e aquela coragem de parar de caber onde a alma apertou.",
  "Corpo em modo surpresa": "Hormônios, memória, visão, sono e outras novidades que ninguém colocou no manual.",
  "Pausa sem culpa": "Descanso, silêncio e o direito de não transformar cada minuto em produtividade.",
  "Beleza sem tribunal": "Cabelo, pele, espelho e escolhas estéticas sem patrulha nem pedido de desculpa.",
  "Rindo para não surtar": "Humor maduro para atravessar os dias em que a paciência sai antes da gente.",
  "Confissões da maturidade": "Histórias mais íntimas, bastidores e pensamentos que só aparecem quando a conversa esquenta.",
};

function FeaturedJournal({ post }: { post: JournalPost }) {
  const copy = post.content.replace(/<[^>]+>/g, "").slice(0, 170);
  return (
    <article className="featured-card luxe-card">
      {post.image_url && (
        <Link href={`/blog/${post.slug}`} className="featured-card__media">
          <Image src={post.image_url} alt={post.title} fill sizes="(max-width:760px) 100vw,46vw" className="object-cover transition duration-700 hover:scale-105" unoptimized />
        </Link>
      )}
      <div className="featured-card__body">
        <p className="eyebrow">{post.category || "Papo de Mulher"} • {new Date(post.created_at).toLocaleDateString("pt-BR")}</p>
        <h2 className="font-display mt-3 text-4xl leading-none text-[var(--champagne-pale)]">{post.title}</h2>
        <p className="muted my-4 text-sm leading-7">{copy}{post.content.length > 170 ? "…" : ""}</p>
        <Link href={`/blog/${post.slug}`} className="ghost-button">Continuar lendo →</Link>
      </div>
    </article>
  );
}

type TaggedPost = JournalPost & { tagSlugs?: string[] };

export default function BlogFilters({ posts, tagGroups = [] }: { posts: TaggedPost[]; tagGroups?: SmartTagGroup[] }) {
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [selectedTags, setSelectedTags] = useState<Record<string, string[]>>({});
  const [appliedTags, setAppliedTags] = useState<Record<string, string[]>>({});
  const filters = useMemo(
    () => PAPO_FILTERS.map((filter) => ({ key: `papo:${filter}` as FilterKey, label: filter, count: posts.filter((post) => resolvePapoFilter(post) === filter).length })),
    [posts],
  );
  const filteredPosts = useMemo(() => {
    const matchesTopics = (post: TaggedPost) => tagGroups.every((group) => {
      const selected = appliedTags[group.key] || [];
      return !selected.length || selected.some((slug) => post.tagSlugs?.includes(slug));
    });
    if (activeFilter.startsWith("papo:")) {
      const filter = activeFilter.slice("papo:".length) as PapoFilter;
      return posts.filter((post) => resolvePapoFilter(post) === filter && matchesTopics(post));
    }
    return posts.filter(matchesTopics);
  }, [activeFilter, posts, appliedTags, tagGroups]);
  const activeLabel = activeFilter === "all" ? "Todas as conversas" : activeFilter.slice("papo:".length);
  const isDefaultView = activeFilter === "all" && !Object.values(appliedTags).some((slugs) => slugs.length > 0);
  const picks = useMemo(
    () => isDefaultView
      ? pickHighlights(posts).map(({ kind, item }) => ({
          kind,
          item: {
            id: item.id,
            title: item.title,
            image_url: item.image_url,
            excerpt: `${item.content.replace(/<[^>]+>/g, "").slice(0, 170)}${item.content.length > 170 ? "…" : ""}`,
            href: `/blog/${item.slug}`,
            eyebrow: item.category || "Papo de Mulher",
            cta: "Continuar lendo →",
          },
        }))
      : [],
    [isDefaultView, posts],
  );
  const pickedIds = new Set(picks.map((pick) => pick.item.id));
  const listPosts = picks.length ? filteredPosts.filter((post) => !pickedIds.has(post.id)) : filteredPosts;
  const featuredPost = picks.length ? undefined : listPosts[0];
  const remainingPosts = picks.length ? listPosts : listPosts.slice(1);
  const toggleTag = (groupKey: string, slug: string) => setSelectedTags((previous) => {
    const selected = previous[groupKey] || [];
    return { ...previous, [groupKey]: selected.includes(slug) ? selected.filter((item) => item !== slug) : [...selected, slug] };
  });

  return (
    <section className="listing-flow" aria-label="Conversas filtradas">
      <details className="filter-drawer">
        <summary>Filtrar</summary>
        <div className="filter-drawer__panel">
          <p className="filter-drawer__label">Por sentimento</p>
          <FilterChipBar
            ariaLabel="Filtros do Papo de Mulher Madura"
            activeKey={activeFilter}
            onSelect={(key) => setActiveFilter(key as FilterKey)}
            options={[{ key: "all" as FilterKey, label: "Todas", count: posts.length }, ...filters]}
            compact
          />
          <SmartTagFilters groups={tagGroups.map((group) => ({ ...group, options: group.options.map((option) => ({ ...option, count: posts.filter((post) => post.tagSlugs?.includes(option.slug)).length })) }))} selected={selectedTags} onToggle={toggleTag} onApply={() => setAppliedTags(selectedTags)} onClear={() => { setSelectedTags({}); setAppliedTags({}); }} />
        </div>
      </details>
      <div className="mt-4" aria-live="polite">
        <p className="mb-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
          {filteredPosts.length} {filteredPosts.length === 1 ? "papo nesta seleção" : "papos nesta seleção"}
          {activeFilter !== "all" && ` · ${filterCopy[activeLabel as PapoFilter]}`}
        </p>
        {filteredPosts.length ? (
          <>
            <HighlightStrip picks={picks} />
            {picks.length > 0 && remainingPosts.length > 0 && <h2 className="rest-title font-display">Mais para você ler</h2>}
            {featuredPost && <FeaturedJournal post={featuredPost} />}
            <section className="newsletter-cta newsletter-cta--between-list" aria-labelledby="blog-newsletter-title">
              <div>
                <p className="eyebrow">Emails para mulheres 50+</p>
                <h2 id="blog-newsletter-title" className="font-display text-3xl leading-none text-[var(--champagne-pale)]">Fica por dentro, amiga.</h2>
                <p className="muted mt-3 leading-7">Receba novidades 50+, achados sinceros e nossos papos antes que eles se percam no feed.</p>
              </div>
              <NewsletterSignup source="blog-lista" />
            </section>
            <LoadMoreGrid total={filteredPosts.length} noun="papos" items={remainingPosts.map((post) => <JournalCard key={post.id} post={post} href={`/blog/${post.slug}`} />)} />
          </>
        ) : (
          <div className="empty-state">
            Nada por aqui ainda. Esse sentimento está reservado para uma próxima conversa boa.
          </div>
        )}
      </div>
    </section>
  );
}
