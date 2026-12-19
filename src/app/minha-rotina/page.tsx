import { pageMetadata } from "@/lib/seo";
import { createClient } from "@/utils/supabase/server";
import type { Tag } from "@/lib/tags";
import { SKINCARE_CONCERN_SLUGS } from "@/lib/routine";
import MinhaRotinaClient from "./MinhaRotinaClient";

export const revalidate = 0;

export const metadata = pageMetadata("/minha-rotina", "Minha rotina", "Organize seus achados e monte uma rotina de autocuidado do seu jeito.");

export default async function MinhaRotina() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("tags")
    .select("id,name,slug,type")
    .eq("type", "concern")
    .in("slug", SKINCARE_CONCERN_SLUGS)
    .order("name", { ascending: true });
  const concernTags = ((data || []) as Tag[]).map((tag) => ({ slug: tag.slug, name: tag.name }));

  return <MinhaRotinaClient concernTags={concernTags} />;
}
