import { NextResponse, type NextRequest } from "next/server";

const COOKIE_ACCESS_TOKEN = "ok_access_token";
const COOKIE_REFRESH_TOKEN = "ok_refresh_token";
const COOKIE_DEMO_SESSION = "ok_demo_session";

function sessiyaCookieBormi(request: NextRequest): boolean {
  return Boolean(
    request.cookies.get(COOKIE_ACCESS_TOKEN)?.value ||
      request.cookies.get(COOKIE_REFRESH_TOKEN)?.value ||
      request.cookies.get(COOKIE_DEMO_SESSION)?.value
  );
}

function ochiqYolmi(pathname: string): boolean {
  if (pathname === "/kirish") return true;
  if (pathname.startsWith("/xona/")) return true;
  if (pathname === "/api/auth/kirish") return true;
  if (pathname === "/api/auth/royxatdan-otish") return true;
  if (pathname === "/api/auth/chiqish") return true;
  if (pathname === "/api/health") return true;
  if (pathname === "/api/diagnostika/xato") return true;
  // Vercel Cron endpointi ichida CRON_SECRET bilan tekshiriladi
  if (pathname === "/api/cron/yozuv-tozalash") return true;
  // /api/livekit/token ichida rol bo'yicha tekshiriladi (o'qituvchi -> auth, o'quvchi -> rozilik)
  if (pathname === "/api/livekit/token") return true;
  // O'quvchi kutish ro'yxati va qoidabuzarlik hodisalari (ichida metod/rol bo'yicha tekshiriladi)
  if (/^\/api\/xonalar\/[^/]+\/(ishtirokchilar(\/[^/]+)?|hodisalar)$/.test(pathname)) {
    return true;
  }
  return false;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (ochiqYolmi(pathname)) {
    return NextResponse.next();
  }

  if (sessiyaCookieBormi(request)) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { xato: "Tizimga kirish talab qilinadi." },
      { status: 401 }
    );
  }

  const kirishUrl = new URL("/kirish", request.url);
  if (pathname !== "/") {
    kirishUrl.searchParams.set("keyingi", pathname);
  }
  return NextResponse.redirect(kirishUrl);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
