import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import QuoteShareButton from "../../ui/QuoteShareButton";

type Props = { params: Promise<{ id: string }> };
const getQuote = cache(async (id: string) => {
  const db = await createClient();
  const { data } = await db.from("quotes").select("quote,created_at").eq("id", id).maybeSingle();
  if (!data) notFound();
  return data;
});

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const { quote } = await getQuote(id);
  return pageMetadata("/pilulas/" + id, quote, quote);
}

export default async function Pilula({ params }: Props) {
  const { id } = await params;
  const { quote, created_at } = await getQuote(id);
  return <main className="site-shell">
    <article className="article-shell luxe-card p-7 md:p-12">
      <Link className="eyebrow" href={"/pilulas#quote-" + id}>← Todas as pílulas</Link>
      <h1 className="font-display my-8 text-4xl italic">“{quote}”</h1>
      <p className="muted mb-5">Luana ☾ · {new Date(created_at).toLocaleDateString("pt-BR")}</p>
      <QuoteShareButton id={id} quote={quote} />
    </article>
  </main>;
}
