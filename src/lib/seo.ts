import type { Metadata } from "next";
import { createClient } from "@/utils/supabase/server";
import { absoluteUrl, plainTextFromHtml } from "./share-metadata";

export function pageMetadata(path: string, title: string, description: string, image?: string | null, article = false): Metadata {
  const url = absoluteUrl(path);
  const images = [{ url: absoluteUrl(image), alt: title }];
  const fullTitle = title.trim() + " | Entreluar";
  return {
    title: { absolute: fullTitle }, description, alternates: { canonical: url },
    openGraph: { title: fullTitle, description, url, images, type: article ? "article" : "website", locale: "pt_BR", siteName: "Entreluar" },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
  };
}

type Content = { id: string; title: string; image_url?: string | null; seo_description?: string | null };
export async function contentMetadata(path: string, item: Content) {
  const db = await createClient();
  const product = path.startsWith("/vitrine/");
  const review = path.startsWith("/resenhas/");
  let description = item.seo_description?.trim();
  if (!description) {
    const { data } = await db.from("content_summaries").select("what_is,noticed,used_for")
      .eq("content_type", product ? "product" : "journal").eq("content_id", item.id).maybeSingle();
    description = data?.what_is || data?.noticed || data?.used_for;
  }
  let title = item.title.trim();
  // Evita títulos duplicados entre a resenha e a ficha do mesmo produto.
  if (review) {
    const { data } = await db.from("products").select("id").eq("title", title).limit(1);
    if (data?.length) title = "Resenha de " + title;
  }
  const intro = product ? "Na minha bancada" : review ? "O que estudei" : "Na minha roda de conversa";
  return pageMetadata(path, title, plainTextFromHtml(description || intro + " — " + title, 155), item.image_url, true);
}
