"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";

type CopyPlaceLinkButtonProps = {
    url: string;
    className?: string;
};

export function CopyPlaceLinkButton({ url, className }: CopyPlaceLinkButtonProps) {
    const [copied, setCopied] = useState(false);

    async function handleCopy() {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Fallback for older browsers
            const input = document.createElement("input");
            input.value = url;
            document.body.appendChild(input);
            input.select();
            document.execCommand("copy");
            document.body.removeChild(input);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    }

    return (
        <button
            type="button"
            onClick={handleCopy}
            className={
                className ||
                "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#EBE5DC] bg-white px-5 py-2.5 text-xs font-bold text-[#19120D] shadow-2xs transition hover:border-[#FF5C35] hover:bg-[#FFF5F2] hover:text-[#D8431F] active:scale-[0.98]"
            }
        >
            {copied ? (
                <>
                    <Check className="h-4 w-4 text-[#16A34A]" />
                    <span className="text-[#166534]">Link Disalin!</span>
                </>
            ) : (
                <>
                    <Link2 className="h-4 w-4 text-[#756A63]" />
                    <span>Salin Link</span>
                </>
            )}
        </button>
    );
}
