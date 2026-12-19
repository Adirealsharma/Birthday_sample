import { test, expect } from "@playwright/test";
import { birthdayConfig as config } from "../src/config/birthdayConfig";
for (const [width, height] of [
  [1366, 768],
  [390, 844],
  [320, 568],
]) {
  test("cake " + width, async ({ page }, info) => {
    test.setTimeout(100000);
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      window.AudioContext = class extends AudioContext {
        constructor() {
          super();
          Object.assign(window, { musicContext: this });
        }
      };
    });
    await page.goto("/", { timeout: 45000 });
    for (const label of [
      "Knock on the door",
      "Open the letter",
      "See my surprise",
      "Open the curtains",
      config.chocolate.title,
      config.chocolate.skip,
    ]) {
      await page.getByRole("button", { name: label }).click();
    }
    for (let i = 1; i <= 3; i++) {
      await page
        .getByRole("button", { name: config.gifts.open + " " + i })
        .click();
      await page.getByText(config.gifts.close).click();
    }
    const copy = config.cake;
    await page.getByText(copy.next).click();
    await expect(page.getByText(copy.prompt)).toBeVisible();
    if (width !== 320)
      await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.waitForTimeout(400);
    await page.screenshot({ path: info.outputPath("lit.jpg"), fullPage: true });
    const tableY = await page
      .locator(".dessert")
      .evaluate((n) => n.getBoundingClientRect().top);
    for (let i = 0; i < 2; i++) {
      await expect(page.locator(".ember")).toHaveCount(5);
      await expect(page.locator(".ember").last()).toHaveCSS("opacity", "1");
      const button = page.getByText(copy.blow);
      if (i) await button.press("Enter");
      else await button.click();
      if (!i && width !== 320) {
        await page.waitForTimeout(1230);
        await page.screenshot({ path: info.outputPath("smoke.jpg") });
        await page.waitForTimeout(630);
        await page.screenshot({ path: info.outputPath("clap.jpg") });
      }
      await expect(page.getByText(copy.blessing)).toBeVisible({
        timeout: 8500,
      });
      for (const flame of await page.locator(".ember").all())
        await expect(flame).toHaveCSS("opacity", "0");
      expect(
        await page
          .locator(".dessert")
          .evaluate((n) => n.getBoundingClientRect().top),
      ).toBeCloseTo(tableY, 0);
      if (!i) await page.getByText(copy.relight).click();
    }
    await page.waitForTimeout(800);
    await page.screenshot({
      path: info.outputPath("done.jpg"),
      fullPage: true,
    });
    await page.getByText(copy.read).click();
    await expect(page.getByText(config.letter[0])).toBeVisible();
    await expect(page.getByText(config.senderName)).toBeVisible();
    const end = config.ending;
    await page.waitForTimeout(900);
    await page.screenshot({
      path: info.outputPath("letter.jpg"),
      fullPage: true,
    });
    await page.getByText(end.next).click();
    await expect(page.getByText(end.greeting)).toBeVisible();
    await page.waitForTimeout(2200);
    await page.screenshot({
      path: info.outputPath("night.jpg"),
      fullPage: true,
    });
    await expect(page.getByText(end.farewell)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    const audioState = () =>
      page.evaluate(
        () =>
          (window as Window & { musicContext?: AudioContext }).musicContext
            ?.state,
      );
    expect(await audioState()).toBeUndefined();
    await page.getByLabel(config.audio.enable).click();
    await expect.poll(audioState).toBe("running");
    for (const i of [3, 0, 2, 4, 1]) {
      const star = page.getByRole("button", { name: "Star " + (i + 1) });
      if (i === 0) await star.press("Enter");
      else await star.click();
      await expect(page.getByRole("status")).toHaveText(
        end.stars[i].replace("{name}", config.recipientName),
      );
    }
    await page.waitForTimeout(500);
    await page.screenshot({
      path: info.outputPath("note.jpg"),
      fullPage: true,
    });
    await page.getByLabel(config.audio.mute).click();
    await expect.poll(audioState).toBe("suspended");
    await page.getByLabel(config.audio.enable).click();
    await page.getByText(end.letter).click();
    await expect(page.getByText(config.senderName)).toBeVisible();
    await expect.poll(audioState).toBe("running");
    await page.getByText(end.next).click();
    await expect(page.getByLabel(config.audio.mute)).toBeVisible();
    await page.getByText(end.replay).click();
    await expect(page.getByLabel("Knock on the door")).toBeVisible();
  });
}
