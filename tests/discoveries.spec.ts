import { catchChocolates } from "./playGame";
import { test, expect } from "@playwright/test";
import { birthdayConfig as copy } from "../src/config/birthdayConfig";
const eggs = copy.easterEggs;
for (const mode of ["touch", "keyboard", "mouse"] as const) {
  test("discoveries " + mode, async ({ browser }, info) => {
    test.setTimeout(150000);
    const mobile = mode === "touch";
    const page = await browser.newPage({
      hasTouch: mobile,
      isMobile: mobile,
      viewport: mobile
        ? { width: 320, height: 568 }
        : { width: 1366, height: 768 },
      reducedMotion: mode === "keyboard" ? "reduce" : "no-preference",
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(10000);
    await page.goto("http://127.0.0.1:5188/", { timeout: 45000 });
    const control = (name: string) =>
      page.getByRole("button", { name, exact: true });
    async function press(name: string) {
      const target = control(name);
      if (mode === "touch") await target.tap();
      else if (mode === "keyboard") await target.press("Enter");
      else await target.click();
    }
    async function shot(name: string) {
      await page.waitForTimeout(630);
      await page.screenshot({
        path: info.outputPath(name + ".jpg"),
        fullPage: true,
      });
    }
    await test.step("A streak resets on interruption and only the fifth activation triggers", async () => {
      const tap = () => press(eggs.attention.label);
      await expect(page.getByText(copy.messages.psst)).toBeVisible();
      await tap();
      await tap();
      await page.locator(".world").click({ position: { x: 3, y: 5 } });
      for (let i = 0; i < 4; i++) await tap();
      await expect(page.getByText(eggs.attention.message)).toHaveCount(0);
      await tap();
      await expect(page.getByText(eggs.attention.message)).toBeVisible();
      await expect(page.locator(".shy-paw")).toHaveCount(2);
      await expect(control(eggs.flower.label)).toBeDisabled();
      await shot("bashful");
      await expect(page.locator(".peek .idle")).toBeVisible();
      await expect(page.getByText(copy.messages.psst)).toBeVisible();
    });
    await test.step("Bloom and interrupt with a chapter transition", async () => {
      await press(eggs.flower.label);
      await expect(page.getByText(eggs.flower.message)).toBeVisible();
      await expect(page.locator(".petals-ring")).toBeVisible();
      if (mode === "keyboard")
        expect(await page.evaluate(() => document.getAnimations().length)).toBe(
          0,
        );
      await shot("flower");
      await press("Knock on the door");
      await press("Open the letter");
      await expect(page.getByText(eggs.flower.message)).toHaveCount(0);
    });
    await press("See my surprise");
    await press("Open the curtains");
    await press(copy.chocolate.title);
    if (mode === "mouse") {
      await press(copy.chocolate.start);
      await page.locator(".chocolate.play").waitFor();
      await catchChocolates(page);
      await press(copy.chocolate.continue);
    } else await press(copy.chocolate.skip);
    await test.step("Three different gifts unlock a fourth without replacing the cake link", async () => {
      for (const i of [2, 1, 3]) {
        await expect(control(eggs.gift.label)).toHaveCount(0);
        await press(copy.gifts.open + " " + i);
        await press(copy.gifts.close);
      }
      await expect(control(copy.cake.next)).toBeEnabled();
      await expect(control(eggs.gift.label)).toBeInViewport({ ratio: 1 });
      await shot("table");
      await press(eggs.gift.label);
      await expect(page.getByRole("dialog")).toContainText(eggs.gift.message);
      await expect(page.locator(".gold-card .celebrate")).toBeVisible();
      await shot("gold");
      await press(copy.gifts.close);
      await press(copy.cake.next);
    });
    await press(copy.cake.blow);
    await press(copy.cake.read);
    await press(copy.ending.next);
    await test.step("Moon restores the selected star and cannot stack with a hug", async () => {
      await press("Star 2");
      await press(eggs.moon.label);
      await expect(page.getByText(eggs.moon.message)).toBeVisible();
      await expect(control(eggs.hug.label)).toBeDisabled();
      await expect(page.locator(".meteors i")).toHaveCount(3);
      await shot("moon");
      await expect(page.locator("#star-note")).toHaveText(
        copy.ending.stars[1].replace("{name}", copy.recipientName),
      );
    });
    await test.step("Repeat the hug", async () => {
      for (let i = 0; i < 2; i++) {
        await press(eggs.hug.label);
        await expect(page.getByText(eggs.hug.message)).toBeVisible();
        await expect(page.locator(".hugging .hearts")).toBeAttached();
        if (!i) await shot("hug");
        await expect(page.getByText(copy.ending.farewell)).toBeVisible();
      }
    });
    await test.step("A completed replay gets a greeting, a fresh visit does not", async () => {
      await press(copy.ending.replay);
      await expect(page.getByText(eggs.replay.message)).toBeVisible();
      await shot("again");
      await page.reload();
      await expect(page.getByText(copy.messages.psst)).toBeVisible();
      await expect(page.getByText(eggs.replay.message)).toHaveCount(0);
    });
    expect(errors).toEqual([]);
    await page.close();
  });
}
