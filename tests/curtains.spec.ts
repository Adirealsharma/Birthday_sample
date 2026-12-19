import { test, expect, devices, webkit, type Page } from "@playwright/test";
import { birthdayConfig as config } from "../src/config/birthdayConfig";

async function arrive(page: Page, animated = false) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const name of [
    "Knock on the door",
    "Open the letter",
    "See my surprise",
  ])
    await page.getByRole("button", { name }).click();
  await expect(page.getByText(config.messages.curtains)).toBeVisible();
  if (animated) await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => document.fonts.ready);
}
const width = (page: Page, side: string) =>
  page
    .locator("." + side + "-panel .drape")
    .evaluate((el) => el.getBoundingClientRect().width);
async function dark(page: Page) {
  await expect(page.locator(".salute")).toHaveCSS("opacity", "0");
  await expect(page.locator(".garland i").first()).toHaveCSS("opacity", "0");
  await expect(page.locator(".invitation button")).toBeDisabled();
}
async function revealed(page: Page) {
  await expect(page.locator(".wing[data-open=true]")).toHaveCount(2);
  await expect(page.locator(".invitation button")).toBeEnabled();
  await expect(page.locator(".garland i").last()).toHaveCSS("opacity", "1");
  await expect(page.locator(".salute")).toHaveCSS("opacity", "1");
}
test.setTimeout(75000);
test("mouse threshold, wrong direction, independent panels and reveal", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1200, height: 780 });
  await arrive(page, true);
  await page.screenshot({ path: info.outputPath("closed.jpg") });
  async function drag(x: number, end: number) {
    await page.mouse.move(x, 340);
    await page.mouse.down();
    await page.mouse.move(end, 340, { steps: 6 });
  }
  await drag(500, 740);
  await page.mouse.up();
  await expect.poll(() => width(page, "left")).toBeCloseTo(600, 0);
  await drag(537, 167); // 370 of 570, just below 65%
  await expect.poll(() => width(page, "left")).toBeCloseTo(230, 0);
  await page.mouse.up();
  await expect.poll(() => width(page, "left")).toBeCloseTo(600, 0);
  await drag(537, 165);
  await page.mouse.up();
  await expect(page.locator(".left-panel")).toHaveAttribute(
    "data-open",
    "true",
  );
  await dark(page);
  await drag(665, 1050);
  await expect.poll(() => width(page, "right")).toBeCloseTo(215, 0);
  await dark(page);
  await page.screenshot({ path: info.outputPath("partial.jpg") });
  await page.mouse.up();
  await revealed(page);
  await page.screenshot({ path: info.outputPath("open.jpg") });
  await page.locator(".invitation button").click();
  await expect(page.locator(".chocolate")).toBeVisible();
});
test("Android emulation: simultaneous touch, cancellation and reverse release order", async ({
  browser,
  baseURL,
}, info) => {
  const page = await browser.newPage({ ...devices["Pixel 7"], baseURL });
  await arrive(page, true);
  const cdp = await page.context().newCDPSession(page);
  const w = page.viewportSize()!.width;
  async function touch(
    type: "touchStart" | "touchMove" | "touchEnd" | "touchCancel",
    xs: number[],
  ) {
    await cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: xs.map((x, i) => ({ id: i + 1, x: x * w, y: 330 })),
    });
  }
  await page.screenshot({ path: info.outputPath("phone.jpg") });
  await touch("touchStart", [0.43, 0.57]);
  await touch("touchMove", [0.04, 0.97]);
  await touch("touchCancel", []);
  await expect.poll(() => width(page, "left")).toBeCloseTo(w / 2, 0);
  await expect.poll(() => width(page, "right")).toBeCloseTo(w / 2, 0);
  await touch("touchStart", [0.43, 0.57]);
  await touch("touchMove", [0.19, 0.94]);
  await expect.poll(() => width(page, "left")).toBeLessThan(w * 0.29);
  await expect.poll(() => width(page, "right")).toBeLessThan(w * 0.18);
  await dark(page);
  await page.screenshot({ path: info.outputPath("two.jpg") });
  await touch("touchEnd", []);
  await expect(page.locator(".right-panel")).toHaveAttribute(
    "data-open",
    "true",
  );
  await expect.poll(() => width(page, "left")).toBeCloseTo(w / 2, 0);
  await dark(page);
  await touch("touchStart", [0.43]);
  await touch("touchMove", [0.045]);
  await touch("touchEnd", []);
  await revealed(page);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.close();
});
test("two fingers can finish together with reduced motion", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ ...devices["Pixel 7"], baseURL });
  await arrive(page);
  const session = await page.context().newCDPSession(page);
  for (const type of ["touchStart", "touchMove", "touchEnd"] as const) {
    const xs =
      type === "touchStart"
        ? [170, 240]
        : type === "touchMove"
          ? [14, 395]
          : [];
    await session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: xs.map((x, i) => ({ x, y: 345, id: i + 1 })),
    });
  }
  await revealed(page);
  await page.close();
});
test("iPhone WebKit layout, drag and accessible alternative", async ({
  baseURL,
}, info) => {
  const browser = await webkit.launch({ channel: "" });
  try {
    const page = await browser.newPage({ ...devices["iPhone 13"], baseURL });
    await arrive(page);
    await page.screenshot({ path: info.outputPath("webkit.jpg") });
    await page.mouse.move(348, 300);
    await page.mouse.down();
    await page.mouse.move(235, 300);
    await page.mouse.up();
    await dark(page);
    await page.mouse.move(166, 300);
    await page.mouse.down();
    await page.mouse.move(8, 300);
    await page.mouse.up();
    await expect(page.locator(".left-panel")).toHaveAttribute(
      "data-open",
      "true",
    );
    await dark(page);
    await page.getByRole("button", { name: "Open the curtains" }).tap();
    await revealed(page);
  } finally {
    await browser.close();
  }
});
