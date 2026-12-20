"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";

export interface MobileFounderItem {
    name: string;
    role: string;
    badge: string;
    desc: string;
    image: string;
}

interface MobileFoundersGridProps {
    founders: MobileFounderItem[];
}

export function MobileFoundersGrid({ founders }: MobileFoundersGridProps) {
    const [expandedNames, setExpandedNames] = useState<Record<string, boolean>>({});

    const toggleFounder = (name: string) => {
        setExpandedNames((prev) => ({
            ...prev,
            [name]: !prev[name],
        }));
    };

    return (
        <div className="grid grid-cols-1 gap-3">
            {founders.map((founder) => {
                const isExpanded = Boolean(expandedNames[founder.name]);

                return (
                    <div
                        key={founder.name}
                        className={`overflow-hidden rounded-2xl border bg-white shadow-xs transition-all duration-200 ${
                            isExpanded
                                ? "border-[#ac3311]/35 shadow-sm"
                                : "border-[#E7E0D5]"
                        }`}
                    >
                        <button
                            type="button"
                            onClick={() => toggleFounder(founder.name)}
                            aria-expanded={isExpanded}
                            className="flex w-full items-center gap-3.5 p-3 text-left transition-colors active:bg-[#FAF7F2] cursor-pointer"
                        >
                            {/* Compact Watercolor Portrait Thumbnail */}
                            <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-[#EBE5DC] bg-[#FAF7F2]">
                                <Image
                                    src={founder.image}
                                    alt={founder.name}
                                    fill
                                    sizes="64px"
                                    className="object-cover object-top"
                                />
                            </div>

                            {/* Name & Title only */}
                            <div className="min-w-0 flex-1">
                                <h3 className="text-[15px] font-bold tracking-tight text-[#0d0401] leading-snug">
                                    {founder.name}
                                </h3>
                                <p className="mt-0.5 text-[12px] font-semibold text-[#ac3311]">
                                    {founder.role}
                                </p>
                            </div>

                            {/* Expand Chevron */}
                            <span
                                aria-hidden="true"
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2] text-[#756A63] transition-transform duration-200 ${
                                    isExpanded ? "rotate-180 text-[#ac3311] bg-[#FFECE5]" : ""
                                }`}
                            >
                                <ChevronDown className="h-4 w-4" />
                            </span>
                        </button>

                        {/* Expandable Jobdesk */}
                        {isExpanded && (
                            <div className="border-t border-[#F0EAE1] bg-[#FAF7F2]/70 px-3.5 py-3">
                                <div className="mb-1.5 inline-flex items-center rounded-full bg-[#FFECE5] px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase text-[#ac3311]">
                                    {founder.badge}
                                </div>
                                <p className="text-[12px] leading-relaxed text-[#4e4540]">
                                    {founder.desc}
                                </p>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
