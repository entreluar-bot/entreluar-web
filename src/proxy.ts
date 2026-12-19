import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

const legacy = /^\/blog\/([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})\/?$/i;

export async function proxy(request: NextRequest) {
  const target = request.nextUrl.clone();
  if (target.pathname === "/temas/pele") {
    target.pathname = "/temas/pele-cabelo";
  } else {
    const id = target.pathname.match(legacy)?.[1];
    if (!id) return NextResponse.next();
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const { data, error } = await db.from("journal").select("slug,category").eq("id", id).maybeSingle();
    if (error) return new NextResponse(null, { status: 503 });
    if (!data) return NextResponse.next();
    if (data.category === "Estudei para te explicar") target.pathname = "/resenhas/" + id;
    else if (data.slug) target.pathname = "/blog/" + data.slug;
    else return new NextResponse(null, { status: 503 });
  }
  return NextResponse.redirect(target, 301);
}

export const config = { matcher: ["/temas/pele", "/blog/:id"] };
