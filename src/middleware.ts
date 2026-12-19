import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY as key, SUPABASE_URL as url } from "@/lib/supabase/env";

/** Keeps the Supabase auth cookie fresh. No-op when Supabase isn't configured. */
export async function middleware(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const apex = host === "www.morning-glory.io" ? "morning-glory.io" : host === "www.daily-deal.app" ? "daily-deal.app" : null;
  if (apex) {
    const url = request.nextUrl.clone();
    url.hostname = apex;
    url.protocol = "https:";
    url.port = "";
    return NextResponse.redirect(url, 308);
  }

  let response = NextResponse.next({ request });
  if (!url || !key) return response;
  // Only bother when the visitor has an auth cookie.
  if (!request.cookies.getAll().some((c) => c.name.startsWith("sb-"))) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|placeholders/|ads.txt|robots.txt|sitemap.xml).*)"],
};
