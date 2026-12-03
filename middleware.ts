import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const PUBLIC_ADMIN = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];

/**
 * First line of defence for /admin: refresh the Supabase session cookie and bounce
 * signed-out visitors to the login page. Every admin page and server action still
 * re-checks the admin role on the server (see lib/auth.ts).
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  const path = request.nextUrl.pathname;
  const isPublicAdmin = PUBLIC_ADMIN.some((p) => path.startsWith(p));

  if (!url || !key) {
    if (isPublicAdmin) return response;
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, {
            ...options,
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
          }),
        );
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user && !isPublicAdmin) {
    const to = new URL("/admin/login", request.url);
    return NextResponse.redirect(to);
  }
  if (user && path === "/admin/login") return NextResponse.redirect(new URL("/admin", request.url));
  return response;
}

export const config = { matcher: ["/admin/:path*", "/auth/:path*"] };
