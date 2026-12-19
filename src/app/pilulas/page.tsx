import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import QuoteShareButton from "../ui/QuoteShareButton";
import type { Quote } from "../types";

export const revalidate = 0;

export const metadata = pageMetadata("/pilulas", "Pílulas para os dias reais", "Escrevo frases curtas para você respirar, rir e compartilhar com as amigas.");

export default async function Pilulas() {
  const supabase = await createClient();
  const { data } = await supabase.from("quotes").select("*").order("created_at", { ascending: false });
  const quotes = (data || []) as Quote[];

  return (
    <main className="site-shell">
      <div className="content-wrap">
        <header className="page-intro">
          <p className="eyebrow">Uma dose para hoje</p>
          <h1 className="section-title mt-4">Pílulas para<br /><em>os dias reais</em></h1>
          <p>Frases curtas para respirar, rir e lembrar que nem todo dia precisa virar uma grande lição.</p>
        </header>
        {quotes.length ? (
          <div className="columns-1 gap-5 space-y-5 md:columns-2 lg:columns-3">
            {quotes.map((q) => (
              <article key={q.id} id={`quote-${q.id}`} className="luxe-card mb-5 break-inside-avoid p-7">
                <span className="font-display text-6xl leading-none text-[var(--champagne)]">“</span>
                <p className="font-display -mt-3 text-2xl italic leading-9"><Link href={"/pilulas/" + q.id}>{q.quote}</Link></p>
                <QuoteShareButton id={q.id} quote={q.quote} className="mt-6" />
                <div className="mt-6 flex items-center justify-between border-t border-[var(--line)] pt-4">
                  <span className="text-[10px] uppercase tracking-widest text-[var(--muted)]">{new Date(q.created_at).toLocaleDateString("pt-BR")}</span>
                  <span className="eyebrow">Luana ☾</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">O potinho está vazio por enquanto. Respira: nem todo dia precisa ensinar alguma coisa. ✨</div>
        )}
      </div>
    </main>
  );
}
