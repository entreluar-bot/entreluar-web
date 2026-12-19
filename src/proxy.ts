import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const target = request.nextUrl.clone();
  target.pathname = "/temas/pele-cabelo";
  return NextResponse.redirect(target, 301);
}

export const config = { matcher: ["/temas/pele"] };
