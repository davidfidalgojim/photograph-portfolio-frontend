import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const site = process.env.TEST_SITE || "http://localhost:5173";
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
try {
    const page = await browser.newPage();
    await page.route(site + "/upload-test", (route) =>
        route.fulfill({ contentType: "text/html", body: "<title>Uploads</title>" }),
    );
    await page.goto(site + "/upload-test");
    const result = await page.evaluate(async () => {
        const { uploadEventImagesRequest } =
            await import("/src/services/event-image/event-images.service.ts");
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 24;
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
        const files = ["a.png", "b.png"].map(
            (name) => new File([blob], name, { type: "image/png" }),
        );
        const progress = new WeakMap();
        const calls = { uploads: 0, associations: 0, signatures: 0 };
        const respond = (body, status = 200) => Response.json(body, { status });

        window.fetch = async (target, options) => {
            const path = new URL(target, location.href).pathname;
            if (path.endsWith("/images/signature")) {
                calls.signatures++;
                return respond({
                    cloudName: "test",
                    apiKey: "test",
                    timestamp: 1,
                    signature: "test",
                    folder: "portfolio/events/42",
                });
            }
            if (path.endsWith("/image/upload")) {
                calls.uploads++;
                const name = options.body.get("file").name.replace(/\.[^.]+$/, "");
                return respond({
                    asset_id: "asset-" + name,
                    public_id: "portfolio/events/42/" + name,
                    format: "jpg",
                    secure_url: "https://res.cloudinary.com/test/image/upload/" + name + ".jpg",
                    bytes: 42,
                    width: 24,
                    height: 24,
                });
            }
            if (path.endsWith("/events/42/images")) {
                calls.associations++;
                const body = JSON.parse(options.body);
                if (body.asset_id === "asset-b" && calls.bFailed === undefined) {
                    calls.bFailed = true;
                    return respond({ message: "Fallo temporal" }, 503);
                }
                return respond({ ...body, id: body.asset_id === "asset-a" ? 11 : 12 });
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
        return { error, ids: retried.map((image) => image.id), calls };
    });

    assert.match(result.error, /1 de 2 fotos guardadas.*asociar.*b.png.*Fallo temporal/);
    assert.deepEqual(result.ids, [11, 12]);
    assert.deepEqual(result.calls, { uploads: 2, associations: 3, signatures: 1, bFailed: true });
    console.log("Subida, fallo parcial, reintento sin duplicados y orden de portada verificados.");

    const cover = await page.evaluate(async () => {
        const { uploadCategoryCoverRequest } =
            await import("/src/services/categories/categoryService.ts");
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 24;
        const png = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
        const max = 30 * 1024 * 1024;
        const fileAtSize = (size) =>
            new File([png, new Uint8Array(size - png.size)], "portada.png", { type: "image/png" });
        const sent = [];
        window.fetch = async (target, options) => {
            const path = new URL(target, location.href).pathname;
            if (path.endsWith("/cover/signature")) {
                return Response.json({
                    cloudName: "test",
                    apiKey: "test",
                    timestamp: 1,
                    signature: "test",
                    folder: "portfolio/categories/42",
                });
            }
            if (path.endsWith("/image/upload")) {
                const file = options.body.get("file");
                sent.push({ size: file.size, type: file.type });
                return Response.json({ public_id: "portfolio/categories/42/portada" });
            }
            if (path.endsWith("/categories/42/cover")) return Response.json({ id: 42 });
            throw new Error("Petición imprevista: " + path);
        };
        const category = await uploadCategoryCoverRequest(42, fileAtSize(max));
        let error = "";
        try {
            await uploadCategoryCoverRequest(42, fileAtSize(max + 1));
        } catch (failure) {
            error = failure.message;
        }
        return { id: category.id, sent, error };
    });
    assert.equal(cover.id, 42);
    assert.equal(cover.sent.length, 1);
    assert.equal(cover.sent[0].type, "image/webp");
    assert(cover.sent[0].size < 10_000_000);
    assert.match(cover.error, /30 MB/);
    console.log("Portada de 30 MB comprimida antes de Cloudinary y exceso de tamaño rechazado.");
} finally {
    await browser.close();
}
