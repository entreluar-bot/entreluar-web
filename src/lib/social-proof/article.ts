import type { SupabaseClient } from "@supabase/supabase-js";
import { buildMemoryFromTexts } from "./memory";
import { drawPersonaBatch, type PersonaCard } from "./personas";
import { buildSocialProofPrompt } from "./prompt";
import { validateCommentBatch } from "./validate";

export const socialCommentsSchema = { type: "array", items: { type: "object", properties: { index: { type: "number" }, body: { type: "string" } }, required: ["index", "body"], additionalProperties: false } };

export async function prepareArticleComments(supabase: SupabaseClient, enabled: boolean, title: string) {
  if (!enabled) return null;
  const { data, error } = await supabase.from("journal_comments").select("body").not("journal_id", "is", null).order("created_at", { ascending: false }).limit(80);
  if (error) throw new Error("Não foi possível consultar o histórico dos comentários.");
  const memory = buildMemoryFromTexts([], data || []);
  const cards = drawPersonaBatch(7 + Math.floor(Math.random() * 6), "o artigo gerado nesta resposta");
  const prompt = buildSocialProofPrompt({ title, category: "Diário", sourceText: "O artigo que você está escrevendo nesta mesma resposta.", cards, memory });
  return { cards, memory, prompt: `Além do artigo, gere o campo socialComments seguindo estas instruções. Use o próprio artigo recém-escrito como referência.\n${prompt.replace('Devolva apenas o JSON com o array "comments", mantendo o mesmo "index" numérico de cada ficha e o texto em "body".', 'Retorne os comentários no campo socialComments do objeto principal, com index e body.')}` };
}

export function collectArticleComments(value: unknown, context: Awaited<ReturnType<typeof prepareArticleComments>>): Array<{ body: string; ageBracket: PersonaCard["ageBracket"] }> {
  if (!context || !Array.isArray(value)) return [];
  const items = value.filter((item): item is { index: number; body: string } => item && typeof item.index === "number" && typeof item.body === "string");
  const { approved } = validateCommentBatch(items, context.cards, context.memory);
  return context.cards.flatMap((card) => approved.has(card.index) ? [{ body: approved.get(card.index)!, ageBracket: card.ageBracket }] : []);
}
