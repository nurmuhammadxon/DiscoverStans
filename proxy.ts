import type { NextRequest } from "next/server";
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";
import { REF_COOKIE, REF_COOKIE_MAX_AGE, normalizeRefCode } from "./lib/ref";

const i18nProxy = createProxy(i18nConfig);

export function proxy(req: NextRequest) {
  const response = i18nProxy(req);

  // Hamkor havolasi: ?ref=oldradio → cookie'da 30 kun saqlanadi (oxirgi havola ustun turadi)
  const ref = normalizeRefCode(req.nextUrl.searchParams.get("ref"));
  if (ref) {
    response.cookies.set(REF_COOKIE, ref, {
      maxAge: REF_COOKIE_MAX_AGE,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|assets|favicon.ico|robots.txt|sitemap.xml).*)"],
};
