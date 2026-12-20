import { test, expect, type Page } from "@playwright/test";

async function assertNoHorizontalOverflow(page: Page) {
    const overflow = await page.evaluate(() => {
        return (
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth
        );
    });
    expect(overflow).toBe(false);
}

test.describe("Saranwak E2E Smoke Tests", () => {
    test("homepage loads cleanly without horizontal overflow", async ({ page }) => {
        const pageErrors: string[] = [];
        page.on("pageerror", (err) => pageErrors.push(err.message));

        await page.goto("/");
        await expect(page).toHaveTitle(/Saranwak/i);
        await expect(page.getByRole("heading", { name: "Rekomendasi" })).toBeVisible();
        await assertNoHorizontalOverflow(page);

        expect(pageErrors).toEqual([]);
    });

    test("hero FilterModal selects chips and navigates with active filters", async ({
        page,
        isMobile,
    }) => {
        test.skip(isMobile, "Desktop hero filter trigger");

        await page.goto("/");
        await page.getByRole("button", { name: /Pilih Fasilitas & Suasana/i }).click();

        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();

        await dialog.getByRole("button", { name: "Nugas", exact: true }).click();
        await dialog.getByRole("button", { name: "WiFi", exact: true }).click();
        await dialog.getByRole("button", { name: "Colokan", exact: true }).click();
        await dialog.getByRole("button", { name: "Sedang Buka", exact: true }).click();

        await expect(dialog.getByText("4 parameter filter dipilih")).toBeVisible();
        await dialog.getByRole("button", { name: "Terapkan Filter" }).click();

        await expect(page).toHaveURL(/\/places\/\?.*openNow=true/);
        await expect(page).toHaveURL(/tags=nugas%2Cwifi%2Ccolokan/);
    });

    test("budget filters under-20k, 20k-25k, and Hemat <25k only show matching starting prices", async ({
        page,
    }) => {
        await page.goto("/places/?category=coffee-shop&price=under-20k");
        const priceLabels = await page.locator("article >> text=/^Rp \\d+k$/").allInnerTexts();
        for (const label of priceLabels) {
            const num = Number(label.replace(/[^\d]/g, ""));
            expect(num).toBeGreaterThan(0);
            expect(num).toBeLessThan(20);
        }

        await page.goto("/places/?category=coffee-shop&price=20k-25k");
        const midLabels = await page.locator("article >> text=/^Rp \\d+k$/").allInnerTexts();
        expect(midLabels.length).toBeGreaterThan(0);
        for (const label of midLabels) {
            const num = Number(label.replace(/[^\d]/g, ""));
            expect(num).toBeGreaterThanOrEqual(20);
            expect(num).toBeLessThanOrEqual(25);
        }

        await page.goto("/rekomendasi/murah/");
        const murahLabels = await page.locator("article >> text=/^Rp \\d+k$/").allInnerTexts();
        for (const label of murahLabels) {
            const num = Number(label.replace(/[^\d]/g, ""));
            expect(num).toBeGreaterThan(0);
            expect(num).toBeLessThan(25);
        }
    });

    test("explore /places renders filter UI cleanly on desktop and mobile", async ({
        page,
        isMobile,
    }) => {
        const pageErrors: string[] = [];
        page.on("pageerror", (err) => pageErrors.push(err.message));

        await page.goto("/places/?category=coffee-shop");
        await assertNoHorizontalOverflow(page);

        if (isMobile) {
            const filterTrigger = page.getByRole("button", { name: /Filter Pilihan/i });
            await expect(filterTrigger).toBeVisible();
            await filterTrigger.click();
            await expect(
                page.getByRole("dialog")
            ).toBeVisible();
            await expect(
                page.getByRole("button", { name: /Tampilkan .* Tempat/i })
            ).toBeVisible();
        } else {
            await expect(page.getByText("Filter Kurasi")).toBeVisible();
        }

        expect(pageErrors).toEqual([]);
    });

    test("map page loads without uncaught page errors", async ({ page }) => {
        const pageErrors: string[] = [];
        page.on("pageerror", (err) => pageErrors.push(err.message));

        await page.goto("/map/");
        await expect(page).toHaveTitle(/Saranwak/i);
        await assertNoHorizontalOverflow(page);

        expect(pageErrors).toEqual([]);
    });

    test("place detail page renders sharing & action controls", async ({
        page,
        isMobile,
    }) => {
        const pageErrors: string[] = [];
        page.on("pageerror", (err) => pageErrors.push(err.message));

        await page.goto("/places/boto-brew-coffee/");
        await expect(
            page.getByRole("heading", { name: /Boto Brew Coffee/i }).first()
        ).toBeVisible();
        if (!isMobile) {
            await expect(
                page.getByRole("button", { name: /Salin Link/i })
            ).toBeVisible();
        }
        await assertNoHorizontalOverflow(page);

        expect(pageErrors).toEqual([]);
    });

    test("admin login page renders cleanly without overflow", async ({ page }) => {
        const pageErrors: string[] = [];
        page.on("pageerror", (err) => pageErrors.push(err.message));

        await page.goto("/admin/login/");
        await expect(
            page.getByRole("heading", { name: "Admin Login" })
        ).toBeVisible();
        await expect(page.getByRole("textbox", { name: "Username" })).toBeVisible();
        await expect(page.getByRole("textbox", { name: "Password" })).toBeVisible();
        await expect(
            page.getByRole("button", { name: "Masuk ke CMS" })
        ).toBeVisible();
        await assertNoHorizontalOverflow(page);

        expect(pageErrors).toEqual([]);
    });
});
