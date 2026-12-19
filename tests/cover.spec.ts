import { catchChocolates } from "./playGame";
import { birthdayConfig } from "../src/config/birthdayConfig";
import { test, expect } from "@playwright/test";
for (const [width, height] of [
  [1366, 768],
  [390, 844],
  [320, 568],
]) {
  test("cover " + width, async ({ browser }, info) => {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    page.setDefaultTimeout(9000);
    page.setDefaultNavigationTimeout(45000);
    test.setTimeout(180000);
    await page.goto("http://127.0.0.1:5188");
    await page.waitForTimeout(900);
    await page.screenshot({ path: info.outputPath("house.jpg") });
    await page.getByLabel(birthdayConfig.audio.enable).click();
    const door = page.getByLabel("Knock on the door");
    if (width < 600) await door.tap();
    else await door.press("Enter");
    if (width === 320) await page.getByText("Skip").click();
    const wax = page.getByLabel("Open the letter");
    await expect(wax).toBeVisible({ timeout: 10000 });
    await page.waitForTimeout(700);
    await page.screenshot({ path: info.outputPath("mail.jpg") });
    if (width < 600) await wax.tap();
    else await wax.press("Enter");
    if (width === 320) await page.getByText("Skip").click();
    if (width === 390) await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(".words")).toHaveCSS("opacity", "1", {
      timeout: 9000,
    });
    await expect(page.getByText("See my surprise")).toBeVisible();
    expect(
      await page.evaluate(
        () =>
          document.querySelector(".mail")!.getBoundingClientRect().bottom <
          document.querySelector(".actions")!.getBoundingClientRect().top,
      ),
    ).toBeTruthy();
    await page.screenshot({ path: info.outputPath("note.jpg") });
    await page.getByText("See my surprise").click();

    const pull = page.getByRole("button", { name: "Open the curtains" });
    await expect(pull).toBeVisible();
    await page.waitForTimeout(650);
    await page.screenshot({ path: info.outputPath("closed.jpg") });
    if (width < 600) await pull.tap();
    else await pull.press("Enter");
    if (width === 320) await page.getByText("Skip").click();
    const play = page.getByRole("button", { name: "Chocolate Catcher" });
    await expect(play).toBeVisible({ timeout: 10000 });
    await expect(page.locator(".salute")).toHaveCSS("opacity", "1");
    await expect(page.locator(".garland i").last()).toHaveCSS("opacity", "1");
    await expect(play).toBeInViewport();
    await page.screenshot({
      path: info.outputPath("open.jpg"),
      fullPage: true,
    });
    await play.click();

    const start = page.getByText(birthdayConfig.chocolate.start);
    await expect(start).toBeVisible();
    await page.waitForTimeout(650);
    await page.screenshot({ path: info.outputPath("intro.jpg") });
    await start.click();

    await expect(page.locator(".drop:not([hidden])").first()).toBeVisible();
    await page.keyboard.down("ArrowLeft");
    await page.waitForTimeout(230);
    await page.keyboard.up("ArrowLeft");
    expect(
      await page
        .locator(".runner")
        .evaluate((n) => n.getBoundingClientRect().left + n.clientWidth / 2),
    ).toBeLessThan(width / 2);
    await page.getByLabel("Pause animation").click();
    await page.waitForTimeout(150);
    const frozen = await page.locator(".drop").first().getAttribute("style");
    await page.waitForTimeout(180);
    expect(await page.locator(".drop").first().getAttribute("style")).toEqual(
      frozen,
    );
    await page.getByLabel("Resume animation").click();
    await page.waitForTimeout(2250);
    await page.screenshot({ path: info.outputPath("playing.jpg") });
    await catchChocolates(page);
    await page.screenshot({ path: info.outputPath("finish.jpg") });
    if (width === 390) {
      await page.getByText("Play again").click();
      await expect(page.locator(".treat")).toHaveCount(0);
      await page.getByText("Skip game").click();
    } else await page.getByText("Open my gifts").click();
    const gifts = birthdayConfig.gifts;
    await expect(
      page.getByRole("heading", { name: gifts.title }),
    ).toBeVisible();
    await page.waitForTimeout(700);
    await page.screenshot({ path: info.outputPath("boxes.jpg") });
    for (const revisit of [false, true]) {
      for (const i of [2, 0, 1]) {
        const card = gifts.cards[i];
        const box = page.getByRole("button", {
          name: revisit
            ? gifts.revisit + " " + card.label
            : gifts.open + " " + (i + 1),
        });
        if (width < 600) await box.tap();
        else await box.press("Enter");
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await expect(dialog).toContainText(card.message);
        if (!revisit) {
          await page.waitForTimeout(500);
          await page.screenshot({ path: info.outputPath("card" + i + ".jpg") });
        }
        if (width === 1366) await page.keyboard.press("Escape");
        else await page.getByRole("button", { name: gifts.close }).tap();
        await expect(dialog).toHaveCount(0);
      }
    }
    await expect(page.getByText(gifts.finished)).toBeVisible();
    await page.screenshot({ path: info.outputPath("opened.jpg") });
    await page.close();
  });
}
