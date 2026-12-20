export default function PlaceDetailLoading() {
    return (
        <div className="flex min-h-screen flex-col bg-[#fbf9f5] text-[#1b1c1a] font-sans">
            {/* Mobile App Bar Skeleton */}
            <header className="sticky top-0 z-40 w-full border-b border-[#e4e2de]/60 bg-[#fbf9f5]/95 md:hidden">
                <div className="flex h-14 items-center justify-between px-3">
                    <div className="h-9 w-9 rounded-full bg-[#eae8e4]" />
                    <div className="h-5 w-28 rounded-full bg-[#eae8e4]" />
                    <div className="flex items-center gap-1.5">
                        <div className="h-9 w-9 rounded-full bg-[#eae8e4]" />
                        <div className="h-9 w-9 rounded-full bg-[#eae8e4]" />
                    </div>
                </div>
            </header>

            {/* Mobile Hero + Content Skeleton */}
            <div className="md:hidden">
                <div className="aspect-[4/3] w-full bg-[#eae8e4]" />
                <div className="space-y-3 px-4 pt-4">
                    <div className="h-3.5 w-36 rounded-full bg-[#eae8e4]" />
                    <div className="h-7 w-2/3 rounded-xl bg-[#eae8e4]" />
                    <div className="h-4 w-4/5 rounded-full bg-[#eae8e4]" />
                    <div className="mt-4 h-24 w-full rounded-2xl bg-[#f1efe9]" />
                </div>
            </div>

            {/* Desktop Skeleton */}
            <div className="mx-auto hidden w-full max-w-7xl px-5 pb-16 pt-8 md:block lg:px-8">
                <div className="mb-5 h-4 w-56 rounded-full bg-[#eae8e4]" />
                <div className="h-[420px] w-full rounded-3xl bg-[#eae8e4]" />
                <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
                    <div className="h-64 rounded-2xl bg-[#f1efe9]" />
                    <div className="h-64 rounded-2xl bg-[#f1efe9]" />
                </div>
            </div>
        </div>
    );
}
