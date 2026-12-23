import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const i = 1,
  server = await preview({ preview: { host: "127.0.0.1", port: 4900 + i } });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 375, height: 812 } }),
    url = server.resolvedUrls.local[0],
    go = async (r) => {
      await p.goto(url + "#" + r);
      await p.waitForTimeout(130);
    };
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => d.accept());
  p.setDefaultTimeout(4500);
  await go("home");
  await p.click(".burger");
  await p.click("nav a");
  await p.waitForTimeout(150);
  if (i === 1 || i === 3) {
    await p.click("[aria-label=Theme]");
    await p.reload();
    await p.waitForSelector("body.night");
  }
  if (i < 3) {
    await go("admin");
    await p.click("section .cta");
    await p.fill("form input[type=text]", "Sample");
    await p.click("form button.cta");
    await p.reload();
    await p.getByText("Sample ↗", { exact: true }).waitFor();
    await p.locator(".line").last().getByText("Удалить").click();
    await p.getByText("Сбросить", { exact: true }).click();
  }
  if (i === 0) {
    await go("menu");
    await p.fill("[type=search]", "Манты");
    assert.equal(await p.locator(".dish").count(), 1);
    await p.click(".dish");
    await p.keyboard.press("Escape");
    await go("book");
    await p.locator("header select").selectOption("2");
    await p.fill("[type=date]", "2031-12-24");
    await p.fill("[name=name]", "Test");
    await p.fill("[name=phone]", "77011234567");
    await p.click("form button");
    await p.click("section button.cta");
    await p.reload();
    await p.getByText("Demo booking saved").waitFor();
    await p.click("section button");
  }
  if (i === 1) {
    await go("catalog");
    await p.selectOption('[aria-label="Производитель"]', "AMD");
    await p.selectOption('[aria-label="Сортировка"]', "1");
    await p.waitForSelector("article");
    await go("pc");
    for (const el of await p.locator("label select").all())
      await el.selectOption({ index: 1 });
    await p.click("article .cta");
    await p.fill("[aria-label=Промокод]", "DEMO10");
    await p.reload();
    await p.getByText("−10%").waitFor();
    await p.click('a[href="#checkout"]');
    await p.fill("[name=name]", "Test");
    await p.fill("[name=phone]", "77011234567");
    await p.click("form button.cta");
    await p.waitForURL("**/#orders");
    await p.reload();
    await p.waitForSelector("article");
  }
  if (i === 2) {
    await go("catalog");
    await p.locator("label input").first().fill("100");
    assert.equal(await p.locator("article").count(), 1);
    await go("calc");
    for (let j = 0; j < 8; j++) await p.click("form .cta");
    const download = p.waitForEvent("download");
    await p.click(".split button.cta");
    const file = await download;
    assert.equal(file.suggestedFilename(), "Qurylys.pdf");
    assert.equal(
      (await import("node:fs"))
        .readFileSync(await file.path())
        .subarray(0, 4)
        .toString(),
      "%PDF",
    );
    await p.fill("[name=name]", "Test");
    await p.fill("[name=phone]", "77011234567");
    await p.click("form button.cta");
    await p.getByText(/данные не отправлены/).waitFor();
  }
  if (i === 3) {
    await go("case/1");
    await p.click("[aria-label=Language]");
    await p.click("[aria-label=Mobile]");
    await p.waitForSelector('img[src*="mobile"]');
  }
  assert.deepEqual(errors, []);
  console.log("Passed", i);
} finally {
  await browser.close();
  server.httpServer.close();
}
