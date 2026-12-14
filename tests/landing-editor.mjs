import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const site = "http://localhost:5173";
const api = "http://localhost:3002/api/contact-settings/public";
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
try {
    const before = (await (await fetch(api)).json()).editorial;
    await page.goto(site + "/login");
    await page.locator('input[name="username"]').fill(process.env.QA_USERNAME);
    await page.locator('input[name="password"]').fill(process.env.QA_PASSWORD);
    await page.locator('button[type="submit"]').click();
    await page.getByRole("link", { name: "Reportajes de la landing", exact: true }).click();
    await page.locator(".staff-pick-trigger").click();
    await page.getByRole("dialog").getByRole("button", { name: "Manual", exact: true }).click();
    const rows = page.locator("ul.jf-report-editor__list li");
    const selected = [rows.nth(1), rows.nth(2)];
    for (const row of selected) await row.getByRole("checkbox", { name: /^Incluir/ }).check();
    const title = await selected[1]
        .locator("span")
        .first()
        .evaluate((element) => element.firstChild.textContent.trim());
    for (const row of selected) await row.getByRole("checkbox", { name: /^Fijar/ }).check();
    await page.getByRole("button", { name: "Subir", exact: true }).last().click();
    const preview = page.locator(".latestReports__cardTitle").first();
    assert.equal(await preview.textContent(), title);
    assert.deepEqual((await (await fetch(api)).json()).editorial, before);
    await page.getByRole("button", { name: "Guardar selección" }).click();
    await page.getByText("Selección guardada.", { exact: true }).waitFor();
    await page.goto(site);
    await page
        .locator(".latestReports__cardTitle")
        .first()
        .getByText(title, { exact: true })
        .waitFor();
    const after = (await (await fetch(api)).json()).editorial;
    assert.equal(after.landingReportMode, "manual");
    assert.equal(after.pinnedReportIds.length, 2);
    assert.deepEqual(after.featuredSlots, before.featuredSlots);
    assert.equal(after.latestReportColumns, before.latestReportColumns);
    console.log(
        "Previa sin publicar, selección, fijación, orden y landing pública verificados en Chrome.",
    );
} finally {
    await browser.close();
}
