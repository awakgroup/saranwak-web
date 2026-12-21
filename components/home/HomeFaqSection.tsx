"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { HOME_FAQS, type FaqItem } from "@/lib/faq-data";

export type { FaqItem };
export { HOME_FAQS };

export function HomeFaqSection() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const toggleFaq = (index: number) => {
        setOpenIndex((prev) => (prev === index ? null : index));
    };

    return (
        <section
            id="faq"
            aria-labelledby="faq-heading"
            className="border-t border-[#E4DDD3] pt-8 text-[#201813] sm:pt-12"
        >
            <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-4">
                    <h2
                        id="faq-heading"
                        className="font-serif text-2xl font-bold leading-tight tracking-[-0.02em] text-[#201813] sm:text-3xl"
                    >
                        Tanya Jawab Seputar Saranwak
                    </h2>

                    <p className="mt-2 text-xs font-medium leading-relaxed text-[#756A60] sm:mt-3 sm:text-sm">
                        Semua yang perlu kamu tahu tentang panduan dan kurasi spot ngopi di Kota Padang.
                    </p>
                </div>

                <div className="divide-y divide-[#E4DDD3] border-y border-[#E4DDD3] lg:col-span-8">
                    {HOME_FAQS.map((faq, index) => {
                        const isOpen = openIndex === index;
                        return (
                            <div key={faq.question} className="transition-colors duration-150">
                                <button
                                    type="button"
                                    onClick={() => toggleFaq(index)}
                                    aria-expanded={isOpen}
                                    className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-bold text-[#201813] transition-colors hover:text-[#ac3311] sm:py-5 sm:text-base cursor-pointer"
                                >
                                    <span className="flex-1 pr-2">{faq.question}</span>
                                    <ChevronDown
                                        className={`h-4 w-4 shrink-0 text-[#756A60] transition-transform duration-150 ${
                                            isOpen ? "rotate-180 text-[#ac3311]" : ""
                                        }`}
                                    />
                                </button>

                                {isOpen && (
                                    <div className="pb-5 pr-6 text-xs font-medium leading-relaxed text-[#5A4F46] sm:text-sm sm:leading-6">
                                        <p>{faq.answer}</p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
