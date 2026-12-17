import type { ReactNode } from "react";

export function AdminPanel({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <div className="rounded-2xl border border-[#444748]/40 bg-[#1E1B19] p-4 sm:rounded-[28px] sm:p-5 md:p-7">
            <h2 className="mb-4 text-lg font-black text-[#E9E1DD] sm:mb-6 sm:text-2xl">{title}</h2>
            <div className="space-y-4 sm:space-y-5">{children}</div>
        </div>
    );
}