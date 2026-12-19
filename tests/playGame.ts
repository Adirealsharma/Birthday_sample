import { expect, type Page } from "@playwright/test";
export async function catchChocolates(page: Page) {
  const field = page.locator(".playfield");
  const width = page.viewportSize()!.width;
  const until = Date.now() + 65000;
  while (
    (await page.locator(".chocolate.play").count()) &&
    Date.now() < until
  ) {
    const item = await field.evaluate((area) => {
      const rim = area.querySelector(".rim")!.getBoundingClientRect();
      const rect = [...area.querySelectorAll(".drop:not([hidden])")]
        .map((n) => n.getBoundingClientRect())
        .filter((r) => r.top < rim.y)
        .sort((a, b) => b.top - a.top)[0];
      return rect ? { x: rect.left + rect.width / 2, y: rim.top - 50 } : null;
    });
    if (item) {
      if (width < 600) await page.touchscreen.tap(item.x, item.y);
      else await page.mouse.move(item.x, item.y);
    }
    await page.waitForTimeout(95);
  }
  await expect(page.getByText("Play again")).toBeVisible({ timeout: 6000 });
  await expect(page.locator(".treat")).toHaveCount(10);
}
