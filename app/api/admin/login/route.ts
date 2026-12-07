import { NextResponse } from "next/server";
import { COOKIE_ADMIN, DURASI_SESI_DETIK, buatToken, cekPassword, passwordAdmin } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!passwordAdmin()) {
    return NextResponse.json(
      { message: "ADMIN_PASSWORD belum di-set di environment variables server." },
      { status: 503 },
    );
  }

  const body = await req.json().catch(() => ({}));
  const password = typeof body.password === "string" ? body.password : "";

  if (!cekPassword(password)) {
    // Jeda kecil untuk memperlambat tebak-tebakan password.
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.json({ message: "Password salah." }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_ADMIN, buatToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: DURASI_SESI_DETIK,
  });
  return res;
}
