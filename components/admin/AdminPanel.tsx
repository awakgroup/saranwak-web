import type { ReactNode } from "react";

export function AdminPanel({
    title,
    icon,
    badge,
    children,
}: {
    title: string;
    icon?: ReactNode;
    badge?: string;
    children: ReactNode;
}) {
    return (
        <section className="rounded-xl border border-[#444748]/40 bg-[#1E1B19] p-4 sm:rounded-[28px] sm:p-5 md:p-7">
            <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
                <div className="flex items-center gap-2">
                    {icon ? <span className="text-[#FFB4A3]">{icon}</span> : null}
                    <h2 className="text-base font-semibold tracking-tight text-[#E9E1DD] sm:text-2xl sm:font-black">
                        {title}
                    </h2>
                </div>

                {badge ? (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                        {badge}
                    </span>
                ) : null}
            </div>
            <div className="space-y-4 sm:space-y-5">{children}</div>
        </section>
    );
}
