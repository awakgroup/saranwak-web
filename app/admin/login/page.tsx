"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

type LoginResponse = {
    success?: boolean;
    message?: string;
};

export default function AdminLoginPage() {
    const router = useRouter();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setErrorMessage("");

        if (!username.trim() || !password.trim()) {
            setErrorMessage("Username dan password wajib diisi.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch("/api/admin/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    username: username.trim(),
                    password: password.trim(),
                }),
            });

            const result = await parseLoginResponse(response);

            if (!response.ok) {
                throw new Error(result.message || "Login gagal.");
            }

            router.push("/admin");
            router.refresh();
        } catch (error) {
            setErrorMessage(
                error instanceof Error ? error.message : "Login gagal."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-[#100E0C] px-4 py-8 text-[#E9E1DD]">
            <div className="w-full max-w-sm space-y-6">
                <section className="w-full rounded-[24px] border border-[#444748]/40 bg-[#1E1B19] p-6 shadow-2xl sm:p-8">
                    <header className="space-y-3">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#B52701] text-xs font-black text-[#FFCDC2]">
                                S
                            </div>
                            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#C4C7C8]">
                                SARANWAK CMS
                            </span>
                        </div>

                        <div className="pt-1">
                            <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                                Admin Login
                            </h1>
                            <p className="mt-1.5 text-xs leading-5 text-[#C4C7C8] sm:text-sm">
                                Masuk untuk mengelola database coffee shop &amp; spot WFC Saranwak Padang.
                            </p>
                        </div>
                    </header>

                    <form onSubmit={handleLogin} className="mt-6 space-y-4">
                        <label className="block">
                            <span className="mb-1.5 block text-xs font-bold text-[#E9E1DD] sm:text-sm">
                                Username
                            </span>
                            <input
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                placeholder="admin"
                                className="input-cms"
                                autoComplete="username"
                            />
                        </label>

                        <label className="block">
                            <span className="mb-1.5 block text-xs font-bold text-[#E9E1DD] sm:text-sm">
                                Password
                            </span>
                            <div className="relative flex items-center">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="••••••••"
                                    className="input-cms pr-11"
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                                    className="absolute right-2.5 flex h-8 w-8 items-center justify-center rounded-lg text-[#C4C7C8] transition hover:text-white"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                        </label>

                        {errorMessage ? (
                            <div className="rounded-xl border border-[#FFB4AB]/30 bg-[#93000A]/40 p-3.5 text-xs font-bold text-[#FFDAD6] sm:text-sm">
                                {errorMessage}
                            </div>
                        ) : null}

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-2 w-full rounded-xl bg-white px-5 py-3.5 text-sm font-black text-[#161311] transition hover:bg-[#E2E2E2] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? "Masuk..." : "Masuk ke CMS"}
                        </button>
                    </form>
                </section>

                <div className="flex flex-col items-center gap-2 text-center">
                    <span className="text-[11px] font-semibold tracking-wide text-[#C4C7C8]/60">
                        Saranwak CMS · PWA Ready
                    </span>
                    <Link
                        href="/"
                        className="text-xs font-bold text-[#FFB4A3] transition hover:text-white"
                    >
                        ← Kembali ke Saranwak.com
                    </Link>
                </div>
            </div>

            <style jsx global>{`
        .input-cms {
          width: 100%;
          border-radius: 12px;
          border: 1px solid rgba(68, 71, 72, 0.5);
          background: #100e0c;
          padding: 12px 14px;
          color: #e9e1dd;
          outline: none;
          transition: 0.2s ease;
          font-size: 16px;
        }

        @media (min-width: 640px) {
          .input-cms {
            font-size: 15px;
          }
        }

        .input-cms::placeholder {
          color: rgba(196, 199, 200, 0.4);
        }

        .input-cms:focus {
          border-color: #ffb4a3;
          box-shadow: 0 0 0 1px rgba(255, 180, 163, 0.45);
        }
      `}</style>
        </main>
    );
}

async function parseLoginResponse(response: Response): Promise<LoginResponse> {
    try {
        return (await response.json()) as LoginResponse;
    } catch {
        return {
            success: false,
            message: "Response login tidak valid.",
        };
    }
}