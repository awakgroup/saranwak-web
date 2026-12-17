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
        <main className="flex min-h-screen flex-col items-center justify-center bg-[#100E0C] px-4 py-6 text-[#E9E1DD] antialiased">
            <div className="flex w-full max-w-sm flex-col items-center gap-6">
                <section className="flex w-full flex-col gap-6 rounded-xl border border-[#444748]/40 bg-[#1E1B19] p-6">
                    <header className="flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#B52701]">
                                <span className="text-xs font-semibold text-[#FFCDC2]">S</span>
                            </div>
                            <span className="text-[10px] font-bold tracking-widest text-[#C4C7C8]">
                                SARANWAK CMS
                            </span>
                        </div>

                        <div className="flex flex-col gap-1 pt-1">
                            <h1 className="text-2xl font-semibold leading-8 tracking-tight text-[#E9E1DD]">
                                Admin Login
                            </h1>
                            <p className="text-sm leading-5 text-[#C4C7C8]">
                                Masuk untuk mengelola database coffee shop &amp; spot WFC Saranwak Padang.
                            </p>
                        </div>
                    </header>

                    <form onSubmit={handleLogin} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1">
                            <label
                                htmlFor="username"
                                className="text-xs font-semibold text-[#E9E1DD]"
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
                                className="input-cms"
                                autoComplete="username"
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label
                                htmlFor="password"
                                className="text-xs font-semibold text-[#E9E1DD]"
                            >
                                Password
                            </label>
                            <div className="relative flex items-center">
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="••••••••"
                                    className="input-cms pr-10"
                                    autoComplete="current-password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={
                                        showPassword ? "Sembunyikan password" : "Tampilkan password"
                                    }
                                    className="absolute right-2.5 flex items-center justify-center rounded-lg p-1 text-[#C4C7C8] transition-colors hover:text-[#E9E1DD]"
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

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-1 w-full rounded-lg bg-white px-4 py-3 text-xs font-semibold text-[#100E0C] transition-all duration-150 hover:bg-[#E2E2E2] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? "Masuk..." : "Masuk ke CMS"}
                        </button>
                    </form>

                    <footer className="border-t border-[#444748]/30 pt-2 text-center">
                        <p className="text-xs text-[#C4C7C8]/70">
                            Saranwak CMS · PWA Ready
                        </p>
                    </footer>
                </section>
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