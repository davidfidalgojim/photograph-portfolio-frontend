import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
    headless: true,
});
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const origin = process.env.TEST_SITE || "http://localhost:5173";
const output = process.env.SCREENSHOT_DIR;
try {
    if (output) await mkdir(output, { recursive: true });
    await page.route("**/api/hero-photos/public", (route) => route.fulfill({ json: [] }));
    await page.goto(origin, { waitUntil: "domcontentloaded" });
    const fallback = page.locator('.photo-header__slide--active img[src="/portada-camiones.png"]');
    await fallback.evaluate((img) => img.decode());
    await page.unroute("**/api/hero-photos/public");
    await page.goto(origin, { waitUntil: "domcontentloaded" });
    await page.locator(".latestReports__card").first().waitFor();
    await page.locator(".photo-header__slide--active img").evaluate((img) => img.decode());
    await page
        .locator(".categories-section__grid img,.featuredWorks__card img")
        .evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
    for (const width of [2200, 1920, 1440, 1280, 1024, 768, 430, 390, 320, 375]) {
        await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
        assert(
            await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            "Desbordamiento a " + width,
        );
        const indicators = page.locator(".photo-header__indicator");
        assert((await indicators.count()) > 1);
        assert(
            await indicators.evaluateAll((buttons) =>
                buttons.every((button) => {
                    const { left, right, width } = button.getBoundingClientRect();
                    return width > 0 && left >= 0 && right <= innerWidth;
                }),
            ),
            "Indicadores del carrusel recortados a " + width,
        );
        const edges = await page
            .locator(".latestReports__title, #sobre-mi > h2, #contacto > h2")
            .evaluateAll((headings) =>
                headings.map((heading) => heading.getBoundingClientRect().left),
            );
        assert.equal(edges.length, 3);
        assert(
            edges.every((edge) => Math.abs(edge - edges[0]) < 1),
            "Márgenes de la landing desalineados a " + width,
        );
        console.log("Anchura correcta:", width);
        if (output && [1440, 390].includes(width))
            await page.screenshot({ path: join(output, width + ".png") });
    }
    const lastIndicator = page.locator(".photo-header__indicator").last();
    await lastIndicator.click();
    assert.equal(await lastIndicator.getAttribute("aria-current"), "true");
    await page.locator(".jf-portrait").evaluate((img) => img.decode());
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.getByRole("button", { name: "Abrir menú de navegación" }).click();
    await page
        .locator("#photo-header-navigation")
        .getByRole("link", { name: "Contacto", exact: true })
        .click();
    assert.equal(new URL(page.url()).hash, "#contacto");
    assert.equal(
        await page
            .getByRole("button", { name: "Abrir menú de navegación" })
            .getAttribute("aria-expanded"),
        "false",
    );
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page
        .locator("#photo-header-navigation")
        .getByRole("link", { name: "Inicio", exact: true })
        .click();
    const current = await page.locator(".photo-header__slide--active img").getAttribute("src");
    await page.getByRole("button", { name: "Fotografía siguiente" }).click();
    assert.notEqual(
        await page.locator(".photo-header__slide--active img").getAttribute("src"),
        current,
    );
    await page.locator(".latestReports__readMore").first().click();
    await page.waitForURL(/\/reportajes\/\d+\//);
    await page.locator(".jf-report h1").waitFor();
    assert.equal(await page.locator("dialog[open]").count(), 0);
    const landingReportId = new URL(page.url()).pathname.split("/")[2];
    let releasePhoto;
    const photoGate = new Promise((resolve) => {
        releasePhoto = resolve;
    });
    await page.route(/w_2200/, async (route) => {
        await photoGate;
        await route.continue();
    });
    assert.equal(await page.locator(".jf-report .jf-cover").count(), 0);
    assert.equal(await page.getByRole("heading", { name: "Otros reportajes" }).count(), 0);
    await page.locator(".jf-report .jf-masonry button").first().click();
    await page.locator(".jf-lightbox[open]").waitFor();
    await page.getByRole("status", { name: "Cargando fotografía" }).waitFor();
    releasePhoto();
    await page.locator('.jf-lightbox img[data-ready="true"]').waitFor();
    const firstPhoto = await page.locator(".jf-lightbox img").getAttribute("src");
    await page
        .getByRole("dialog", { name: "Fotografía ampliada" })
        .getByRole("button", { name: "Fotografía siguiente" })
        .click();
    assert.notEqual(await page.locator(".jf-lightbox img").getAttribute("src"), firstPhoto);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
    await page.locator(".jf-lightbox").waitFor({ state: "hidden" });
    assert(await page.locator(".jf-report").isVisible());
    await page.getByRole("link", { name: /Volver a reportajes/ }).click();
    await page.waitForURL("**/#reportajes");
    await page.goto(origin + "/#reportaje-" + landingReportId);
    await page.waitForURL("**/reportajes/" + landingReportId);
    await page.locator(".jf-report h1").waitFor();
    assert.equal(await page.locator("dialog[open]").count(), 0);
    await page.goto(origin + "/#categorias");
    await page.locator(".categories-section__grid a").first().click();
    await page.waitForURL(/\/topic\/\d+$/);
    const topic = page.url();
    const topicId = new URL(topic).pathname.split("/").pop();
    const cards = page.locator(".jf-topic__card");
    await cards.first().waitFor();
    const api = process.env.TEST_API || "http://localhost:3002/api";
    const categoryReports = await (
        await page.request.get(api + "/events/reports?category=" + topicId)
    ).json();
    assert.equal(await cards.count(), Math.min(12, categoryReports.total));
    if (categoryReports.total > 12) {
        await page.getByRole("link", { name: /Siguiente/ }).click();
        await page.waitForURL(/pagina=2$/);
        await page.locator(".jf-topic__card").first().waitFor();
        await page.goto(topic);
    }
    await cards.first().click();
    await page.waitForURL(/\/reportajes\/\d+\//);
    await page.getByRole("heading", { name: "Sobre el reportaje" }).waitFor();
    const reportId = new URL(page.url()).pathname.split("/")[2];
    const report = await (await page.request.get(api + "/events/" + reportId)).json();
    assert(report.categories.some((category) => String(category.id) === topicId));
    assert.equal(
        await page.locator(".jf-report__gallery .jf-masonry button").count(),
        report.images.length,
    );
    for (const item of report.equipment ?? [])
        assert((await page.locator(".jf-report__facts").textContent()).includes(item.name));
    await page.setViewportSize({ width: 390, height: 844 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator(".jf-report__gallery .jf-masonry button").first().click();
    const lightbox = page.locator(".jf-lightbox[open]");
    const box = await lightbox.boundingBox();
    assert.equal(box.width, 390);
    assert.equal(box.height, 844);
    await lightbox.getByRole("button", { name: "Cerrar fotografía" }).click();
    await page.locator(".jf-report .jf-back").click();
    await page.waitForURL(/\/topic\/\d+\?pagina=1$/);
    await page.goto(origin);
    await page.setViewportSize({ width: 1440, height: 1000 });
    assert.equal(await page.locator("#archivo").count(), 0);
    assert.equal(await page.locator("#portfolio").count(), 0);
    await page.goto(origin + "/portfolio");
    await page.waitForURL("**/#categorias");
    await page.goto(origin + "/admin");
    await page.waitForURL("**/login");
    assert.deepEqual(errors, []);
    console.log(
        "Menú, carrusel, reportaje, lightbox, categoría y protección de administración correctos.",
    );
} finally {
    await browser.close();
}
