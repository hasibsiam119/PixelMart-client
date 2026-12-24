import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const roleHome: Record<string, string> = {
  admin: "/dashboard/admin",
  seller: "/dashboard/seller",
  buyer: "/dashboard/buyer",
};

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Read the Better Auth session from the request cookies
  const session = await auth.api.getSession({ headers: req.headers });
  const user = session?.user as { role?: string; status?: string } | undefined;
  const role = user?.role ?? "buyer";

  // Logged-in users do not need the login/register pages
  if (pathname === "/login" || pathname === "/register") {
    if (user) return NextResponse.redirect(new URL(roleHome[role] ?? "/", req.url));
    return NextResponse.next();
  }

  // Everything else matched below needs a session
  if (!user) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Blocked accounts cannot use protected pages
  if (user.status === "blocked") {
    return NextResponse.redirect(new URL("/unauthorized", req.url));
  }

  // Role based dashboard access
  if (pathname.startsWith("/dashboard")) {
    const section = pathname.split("/")[2];

    // /dashboard alone goes to the user's own dashboard
    if (!section) {
      return NextResponse.redirect(new URL(roleHome[role] ?? "/", req.url));
    }

    // A user can only open their own role section
    if (section !== role) {
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/checkout/:path*",
    "/payment/:path*",
    "/login",
    "/register",
  ],
};