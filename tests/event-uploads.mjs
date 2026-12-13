import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const site = process.env.TEST_SITE || "http://localhost:5173";
const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || "chrome"});
try {
    const page = await browser.newPage();
    await page.route(site + "/upload-test", route => route.fulfill({contentType: "text/html", body: "<title>Uploads</title>"}));
    await page.goto(site + "/upload-test");
    const result = await page.evaluate(async () => {
        const {uploadEventImagesRequest} = await import("/src/services/event-image/event-images.service.ts");
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 24;
        const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
        const files = ["a.png", "b.png"].map(name => new File([blob], name, {type: "image/png"}));
        const progress = new WeakMap();
        const calls = {uploads: 0, associations: 0, signatures: 0};
        const respond = (body, status = 200) => Response.json(body, {status});

        window.fetch = async (target, options) => {
            const path = new URL(target, location.href).pathname;
            if (path.endsWith("/images/signature")) {
                calls.signatures++;
                return respond({cloudName: "test", apiKey: "test", timestamp: 1, signature: "test", folder: "portfolio/events/42"});
            }
            if (path.endsWith("/image/upload")) {
                calls.uploads++;
                const name = options.body.get("file").name.replace(/\.[^.]+$/, "");
                return respond({
                    asset_id: "asset-" + name, public_id: "portfolio/events/42/" + name, format: "jpg",
                    secure_url: "https://res.cloudinary.com/test/image/upload/" + name + ".jpg",
                    bytes: 42, width: 24, height: 24,
                });
            }
            if (path.endsWith("/events/42/images")) {
                calls.associations++;
                const body = JSON.parse(options.body);
                if (body.asset_id === "asset-b" && calls.bFailed === undefined) {
                    calls.bFailed = true;
                    return respond({message: "Fallo temporal"}, 503);
                }
                return respond({...body, id: body.asset_id === "asset-a" ? 11 : 12});
            }
            throw new Error("Petición imprevista: " + path);
        };

        let error = "";
        try {
            await uploadEventImagesRequest(42, files, progress);
        } catch (failure) {
            error = failure.message;
        }
        const retried = await uploadEventImagesRequest(42, files, progress);
        return {error, ids: retried.map(image => image.id), calls};
    });

    assert.match(result.error, /1 de 2 fotos guardadas.*asociar.*b.png.*Fallo temporal/);
    assert.deepEqual(result.ids, [11, 12]);
    assert.deepEqual(result.calls, {uploads: 2, associations: 3, signatures: 1, bFailed: true});
    console.log("Subida, fallo parcial, reintento sin duplicados y orden de portada verificados.");
} finally {
    await browser.close();
}
