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
        await expect(page.getByText("Rekomendasi", { exact: false })).toBeVisible();
        await assertNoHorizontalOverflow(page);

        expect(pageErrors).toEqual([]);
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
