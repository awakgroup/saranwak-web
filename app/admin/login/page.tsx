"use client";

import { useState } from "react";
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
        <main className="flex min-h-screen flex-col items-center justify-center bg-[#100E0C] p-6 text-[#E9E1DD] antialiased selection:bg-[#B52701] selection:text-[#FFCDC2]">
            <div className="flex w-full max-w-[420px] flex-col items-center">
                <section className="w-full rounded-xl border border-[#444748] bg-[#1E1B19] p-6 sm:p-8">
                    {/* Brand Badge */}
                    <div className="mb-6 flex items-center gap-3 sm:mb-7">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#B52701] text-base font-bold tracking-tight text-white">
                            S
                        </div>
                        <span className="text-[10px] font-bold tracking-widest text-[#C4C7C8]">
                            SARANWAK CMS
                        </span>
                    </div>

                    {/* Heading & Subtitle */}
                    <div className="mb-6 sm:mb-7">
                        <h1 className="mb-2 text-2xl font-semibold leading-8 tracking-tight text-[#E9E1DD]">
                            Admin Login
                        </h1>
                        <p className="text-sm leading-5 text-[#C4C7C8]">
                            Masuk untuk mengelola database coffee shop &amp; spot WFC Saranwak Padang.
                        </p>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleLogin} className="space-y-5">
                        <div>
                            <label
                                htmlFor="username"
                                className="mb-2 block text-xs font-semibold text-[#C4C7C8]"
                            >
                                Username
                            </label>
                            <input
                                id="username"
                                name="username"
                                type="text"
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                placeholder="admin"
                                className="w-full rounded-lg border border-[#444748] bg-[#100E0C] px-3.5 py-2.5 text-[16px] text-[#E9E1DD] placeholder:text-[#C4C7C8]/40 transition-colors duration-150 focus:border-[#FFB4A3] focus:outline-none focus:ring-2 focus:ring-[#FFB4A3]/30 sm:text-sm"
                                autoComplete="username"
                                required
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-xs font-semibold text-[#C4C7C8]"
                            >
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="••••••••"
                                    className="w-full rounded-lg border border-[#444748] bg-[#100E0C] py-2.5 pl-3.5 pr-11 text-[16px] text-[#E9E1DD] placeholder:text-[#C4C7C8]/40 transition-colors duration-150 focus:border-[#FFB4A3] focus:outline-none focus:ring-2 focus:ring-[#FFB4A3]/30 sm:text-sm"
                                    autoComplete="current-password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={
                                        showPassword ? "Sembunyikan password" : "Tampilkan password"
                                    }
                                    className="absolute inset-y-0 right-0 flex items-center justify-center px-3 text-[#C4C7C8] transition-colors duration-150 hover:text-[#E9E1DD] focus:outline-none"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5" />
                                    ) : (
                                        <Eye className="h-5 w-5" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {errorMessage ? (
                            <div className="rounded-lg border border-[#FFB4AB]/30 bg-[#93000A]/40 p-3 text-xs font-semibold text-[#FFDAD6]">
                                {errorMessage}
                            </div>
                        ) : null}

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-3 text-xs font-semibold text-[#2F3131] transition-colors duration-150 hover:bg-[#E2E2E2] focus:outline-none focus:ring-2 focus:ring-[#FFB4A3] focus:ring-offset-2 focus:ring-offset-[#1E1B19] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <span>{loading ? "Masuk..." : "Masuk ke CMS"}</span>
                            </button>
                        </div>
                    </form>
                </section>

                {/* Subtle Footer */}
                <footer className="mt-6 text-center">
                    <p className="text-xs text-[#C4C7C8]/60">
                        Saranwak CMS · PWA Ready
                    </p>
                </footer>
            </div>

            <style jsx global>{`
        .input-cms {
          width: 100%;
          border-radius: 8px;
          border: 1px solid rgba(68, 71, 72, 0.5);
          background: #100e0c;
          padding: 10px 12px;
          color: #e9e1dd;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
          font-size: 16px;
        }

        @media (min-width: 640px) {
          .input-cms {
            font-size: 14px;
          }
        }

        .input-cms::placeholder {
          color: rgba(196, 199, 200, 0.4);
        }

        .input-cms:focus {
          border-color: #ffb4a3;
          box-shadow: 0 0 0 1px rgba(255, 180, 163, 0.6);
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