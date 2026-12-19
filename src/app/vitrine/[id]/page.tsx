import { markAffiliateLinks } from "@/lib/affiliate";
import AffiliateNotice from "@/app/ui/AffiliateNotice";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { contentMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/share-metadata";
import type { ContentSummary } from "@/lib/summary";
import TopQuickActions from "../../ui/TopQuickActions";
import QuickSummaryCard from "../../ui/QuickSummaryCard";
import AddToRoutineButton from "../../ui/AddToRoutineButton";
import ConversationCircle from "../../ui/ConversationCircle";
import { getApprovedComments } from "@/lib/comments";
import type { JournalComment, Product } from "../../types";

export const revalidate = 0;

type ProductPostProps = { params: Promise<{ id: string }> };

async function getProduct(id: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").eq("id", id).single();
  return data as Product | null;
}

export async function generateMetadata({ params }: ProductPostProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return {};
  return contentMetadata("/vitrine/" + id, product);
}

export default async function ProductPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data }, { data: summaryData }, commentRows] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).single(),
    supabase.from("content_summaries").select("*").eq("content_type", "product").eq("content_id", id).maybeSingle(),
    getApprovedComments(supabase, "product_id", id),
  ]);
  if (!data) notFound();
  const product = data as Product;
  const summary = summaryData as ContentSummary | null;
  const comments = (commentRows || []) as JournalComment[];
  const shareUrl = `${siteUrl}/vitrine/${product.id}`;

  return (
    <main className="site-shell">
      <article className="article-shell luxe-card">
        <div className="p-5 md:p-8">
          <Link href="/vitrine" className="eyebrow inline-flex items-center">← Voltar para a bancada</Link>
        </div>
        {product.image_url && (
          <div className="relative aspect-[4/3] w-full">
            <Image src={product.image_url} alt={product.title} fill priority sizes="(max-width:900px) 100vw,840px" className="object-cover" unoptimized />
          </div>
        )}
        <header className="p-6 md:p-12">
          <p className="eyebrow">{product.category || "Escolha da Luana"}</p>
          <h1 className="section-title my-4">{product.title}</h1>
          <AffiliateNotice />
          <TopQuickActions title={product.title} shareUrl={shareUrl} shareText={`Achei isso aqui e lembrei de você: ${product.title}`} storeUrl={product.shopee_link} />
          {comments.length > 0 && (
            <a href="#conversation-circle-title" className="conversation-jumplink">💬 {comments.length} comentário{comments.length === 1 ? "" : "s"} — ver e participar →</a>
          )}
          {product.price && <p className="font-display text-3xl text-[var(--champagne)]">{product.price}</p>}
          <QuickSummaryCard summary={summary} />
          <div className="prose-luxe mt-8" dangerouslySetInnerHTML={{ __html: markAffiliateLinks(product.description) }} />
          <div className="mt-10 border-t border-[var(--line)] pt-8">
            <AddToRoutineButton id={product.id} title={product.title} image_url={product.image_url} />
          </div>
          <ConversationCircle postId={product.id} postTitle={product.title} postCreatedAt={product.created_at} comments={comments} contentType="product" variant="product" />
          <section className="next-steps" aria-label="Continue navegando">
            <Link href={product.companion_journal_id ? `/resenhas/${product.companion_journal_id}` : "/resenhas"} className="ghost-button">Entender ativos →</Link>
            <Link href="/blog" className="ghost-button">Entrar num papo →</Link>
            <Link href="/pilulas" className="ghost-button">Ler uma pílula →</Link>
          </section>
        </header>
      </article>
    </main>
  );
}
