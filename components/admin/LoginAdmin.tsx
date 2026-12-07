"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginAdmin({ belumDikonfigurasi }: { belumDikonfigurasi: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password) return setError("Masukkan password.");
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) return router.refresh();
      const json = await res.json().catch(() => ({}));
      setError(json.message ?? "Login gagal.");
    } catch {
      setError("Tidak dapat terhubung ke server.");
    }
    setLoading(false);
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <p className="flex items-center gap-2 font-semibold tracking-tight">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-accent" />
          Lapor Air Asrama
        </p>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-ink">Masuk Admin</h1>

        {belumDikonfigurasi ? (
          <p role="alert" className="mt-4 rounded-xl bg-accent-soft px-4 py-3 text-sm leading-relaxed text-accent-dark">
            Halaman admin terkunci karena <code className="font-mono">ADMIN_PASSWORD</code> belum di-set
            di environment variables server.
          </p>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mt-6">
            <label htmlFor="password" className="text-sm font-medium text-ink">
              Password / PIN
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? "password-error" : undefined}
              className={`mt-2 block w-full rounded-xl border bg-white px-4 py-3 text-base text-ink focus:outline-none focus:ring-2 ${
                error ? "border-accent focus:ring-accent/25" : "border-line focus:border-ink/40 focus:ring-ink/10"
              }`}
            />
            {error && (
              <p id="password-error" role="alert" className="mt-1.5 text-sm text-accent-dark">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="mt-6 w-full rounded-xl bg-accent px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-accent-dark disabled:opacity-60"
            >
              {loading ? "Memeriksa…" : "Masuk"}
            </button>
          </form>
        )}

        <a href="/" className="mt-8 inline-block text-sm text-muted hover:text-ink">
          ← Kembali ke beranda
        </a>
      </div>
    </main>
  );
}
