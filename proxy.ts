import { NextResponse, type NextRequest } from "next/server";
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";
import { REF_COOKIE, REF_COOKIE_MAX_AGE, normalizeRefCode } from "./lib/ref";
import { tourExists } from "./lib/tour-exists";

const i18nProxy = createProxy(i18nConfig);

const TOUR_PATH = new RegExp(
  `^/(?:(${i18nConfig.supportedLngs.join("|")})/)?tours/([^/]+)/?$`
);

export async function proxy(req: NextRequest) {
  // Yo'q tur manzili (/tours/abc) haqiqiy 404 qaytarsin, 200 emas
  const tourMatch = TOUR_PATH.exec(req.nextUrl.pathname);
  if (tourMatch && !(await tourExists(decodeURIComponent(tourMatch[2])))) {
    const lng = tourMatch[1] ?? i18nConfig.fallbackLng;
    return NextResponse.rewrite(new URL(`/${lng}/__not-found__`, req.url));
  }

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
