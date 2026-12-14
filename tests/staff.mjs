import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
try {
    await page.goto("http://localhost:5173/login");
    await page.locator('input[name="username"]').fill(process.env.QA_USERNAME);
    await page.locator('input[name="password"]').fill(process.env.QA_PASSWORD);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL("**/admin");
    await page.getByRole("heading", { name: "Resumen", exact: true }).waitFor();
    const navigation = page.getByRole("navigation", { name: "Navegación de administración" });
    assert.equal(await navigation.getByRole("link", { name: "Publicación editorial" }).count(), 0);
    await navigation.getByRole("link", { name: "Collage", exact: true }).click();
    await page.getByRole("button", { name: "Guardar collage" }).waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const tiles = page.locator(".staff-tile");
    assert.equal(await tiles.count(), 6);
    const original = await tiles.allTextContents();
    await tiles.first().click();
    const picker = page.getByRole("dialog");
    await picker.getByRole("button", { name: "Posición vacía", exact: true }).click();
    if (original[0] !== (await tiles.first().textContent())) {
        await page.getByRole("button", { name: "Descartar cambios" }).click();
        assert.deepEqual(await tiles.allTextContents(), original);
    }
    if (process.env.QA_READ_ONLY !== "true") {
        await page.getByRole("button", { name: "Guardar collage" }).click();
        await page.getByText("Collage guardado.", { exact: true }).waitFor();
    }
    const publicPage = await browser.newPage();
    const measure = async (container) =>
        container.locator(".featuredWorks__card").evaluateAll((cards) =>
            cards.map((card) => {
                const { width, height } = card.getBoundingClientRect();
                const image = card.querySelector("img");
                return [
                    width,
                    height,
                    image?.getAttribute("src"),
                    image && getComputedStyle(image).objectFit,
                ];
            }),
        );
    for (const width of [1440, 390]) {
        const viewport = { width, height: 900 };
        await page.setViewportSize(viewport);
        await publicPage.setViewportSize(viewport);
        await publicPage.goto("http://localhost:5173/");
        const published = publicPage.locator(".featuredWorks");
        await published.waitFor();
        await page.getByRole("button", { name: "Vista previa a tamaño real" }).click();
        assert.deepEqual(
            await measure(page.locator(".staff-collage-preview")),
            await measure(published),
        );
        await page.getByRole("button", { name: "Cerrar vista previa" }).click();
    }
    await publicPage.close();
    await page.setViewportSize({ width: 1440, height: 900 });
    const api = "http://localhost:3002/api";
    const reports = await (await fetch(api + "/events/reports")).json();
    const readId = (Array.isArray(reports) ? reports : (reports.items ?? reports.data))?.[0]?.id;
    assert.ok(readId, "Hace falta un reportaje publicado para comprobar la edición");
    for (const route of ["create", readId + "/edit"]) {
        await page.goto("http://localhost:5173/admin/events/" + route);
        await page
            .getByLabel("Descripción corta en español")
            .fill("Descripción de prueba sin guardar", { timeout: 8000 })
            .catch(async (error) => {
                throw new Error(
                    route +
                        " " +
                        page.url() +
                        " " +
                        errors.join(" ") +
                        " " +
                        (await page.locator("main").allTextContents()).join(" ").slice(0, 250),
                    { cause: error },
                );
            });
        await page
            .getByRole("button", { name: /^Motor/ })
            .first()
            .waitFor();
        assert.equal(
            await page
                .locator("form.eventForm")
                .getByRole("checkbox", { name: "Publicado", exact: true })
                .count(),
            0,
        );
        assert.equal(await page.getByText("Opciones de publicación", { exact: true }).count(), 0);
    }
    let update;
    await page.route("**/api/events/" + readId, async (route) => {
        if (route.request().method() !== "PATCH") return route.continue();
        update = route.request().postDataJSON();
        await route.abort();
    });
    const form = page.locator("form.eventForm");
    for (const field of [
        "title_esp",
        "title_eng",
        "description_esp",
        "description_eng",
        "location",
    ]) {
        const input = form.locator(`[name="${field}"]`);
        if (!(await input.inputValue()).trim()) await input.fill("Prueba");
    }
    await Promise.all([
        page.waitForEvent(
            "requestfailed",
            (request) =>
                request.url().endsWith("/api/events/" + readId) && request.method() === "PATCH",
        ),
        form.locator('button[type="submit"]').click(),
    ]);
    assert.equal(update?.introduction, "Descripción de prueba sin guardar");
    for (const field of ["slug", "published_at", "featured_order", "is_published"])
        assert.equal(Object.hasOwn(update, field), false);
    if (process.env.QA_CHECK_LANDING_SETTINGS === "true") {
        await page.getByRole("link", { name: "Presentación y SEO" }).click();
        await page.getByRole("spinbutton", { name: "Número de últimos reportajes" }).fill("6");
        await page.getByRole("spinbutton", { name: "Reportajes por fila en escritorio" }).fill("5");
        await page.getByRole("button", { name: "Guardar", exact: true }).click();
        await page.getByText("Presentación guardada.", { exact: true }).waitFor();
        await page.setViewportSize({ width: 1440, height: 1000 });
        await page.goto("http://localhost:5173/");
        await page.locator(".latestReports__card").nth(5).waitFor();
        const grid = page.locator(".latestReports__grid");
        assert.equal(
            await grid.evaluate(
                (element) => getComputedStyle(element).gridTemplateColumns.split(" ").length,
            ),
            5,
        );
        await page.goto("http://localhost:5173/admin/settings");
        await page.getByRole("spinbutton", { name: "Número de últimos reportajes" }).fill("5");
        await page.getByRole("button", { name: "Guardar", exact: true }).click();
        await page.getByText("Presentación guardada.", { exact: true }).waitFor();
        await page.getByRole("link", { name: "Resumen", exact: true }).click();
    }
    await page.getByRole("link", { name: "Usuarios", exact: true }).click();
    await page.getByText(process.env.QA_USERNAME + " · Activo", { exact: true }).click();
    await page.getByRole("button", { name: "Guardar perfil" }).waitFor();
    await page.getByRole("link", { name: "Resumen", exact: true }).click();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: "Abrir navegación" }).click();
    await navigation.getByRole("link", { name: "Categorías", exact: true }).click();
    await page.getByRole("heading", { name: "Categorías", exact: true }).waitFor();
    assert.equal(await navigation.isVisible(), false);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await page.goto("http://localhost:5173/admin");
    await page.waitForURL("**/login");
    assert.deepEqual(errors, []);
    console.log(
        "Panel, recorte del collage, creación y edición de reportajes y cierre de sesión verificados en Chrome.",
    );
} finally {
    await browser.close();
}
