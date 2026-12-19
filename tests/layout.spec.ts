import { test, expect } from "@playwright/test";
import { birthdayConfig as copy } from "../src/config/birthdayConfig";
const screens = [
  [320, 568],
  [375, 667],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1440, 900],
];
for (const [width, height] of screens) {
  test("layout " + width, async ({ browser }, info) => {
    test.setTimeout(120000);
    const touch = width <= 1024;
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: "reduce",
      permissions: [],
    });
    page.setDefaultTimeout(10000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("requestfailed", (r) => errors.push(r.url()));
    await page.addInitScript(() => {
      Object.defineProperty(window, "AudioContext", { value: undefined });
      Object.defineProperty(navigator, "mediaDevices", { value: undefined });
    });
    await page.goto("http://127.0.0.1:5188/", { timeout: 45000 });
    const shots: string[] = [];
    const capture = async (name: string) => {
      await page.evaluate(() => document.fonts.ready);
      const issues = await page.evaluate(() => {
        const result: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth)
          result.push("horizontal scroll");
        for (const el of document.querySelectorAll(
          "button:not(:disabled),h1,.bubble,.game-copy,.goodnight p,#star-note,.invitation p,.controls,.words,.wish-actions",
        )) {
          if (
            el.closest("[aria-hidden=true]") ||
            el.matches("[aria-hidden=true]")
          )
            continue;
          const box = el.getBoundingClientRect();
          if (
            box.width &&
            (box.left < -1 ||
              box.right > innerWidth + 1 ||
              box.top + scrollY < -1)
          )
            result.push(el.className + " clipped");
        }
        for (const [a, b] of [
          [".game-copy", ".runner"],
          [".prize", ".runner"],
          [".goodnight p", ".night nav"],
          [".bubble", ".door"],
          [".actions", ".mail"],
          [".controls", ".runner"],
          ["#star-note", ".goodnight p"],
        ]) {
          const one = document.querySelector(a)?.getBoundingClientRect(),
            two = document.querySelector(b)?.getBoundingClientRect();
          if (
            one &&
            two &&
            one.bottom > two.top + 1 &&
            one.top < two.bottom - 1 &&
            one.right > two.left &&
            one.left < two.right
          )
            result.push(a + " intersects " + b);
        }
        return result;
      });
      expect.soft(issues, name).toEqual([]);
      const jpg = await page.screenshot({
        type: "jpeg",
        quality: 80,
        fullPage: true,
        path: info.outputPath(name + ".jpg"),
      });
      shots.push(jpg.toString("base64"));
    };
    async function press(name: string) {
      const b = page.getByRole("button", { name, exact: true });
      if (touch) await b.tap();
      else await b.press("Enter");
    }
    await page.locator(".door").waitFor();
    await capture("cottage");
    await press("Knock on the door");
    await page.locator(".wax").waitFor();
    await capture("sealed");
    await press("Open the letter");
    await page.getByText("See my surprise").waitFor();
    await capture("open");
    // Repeated activation must leave exactly one live chapter.
    await page.getByText("See my surprise").evaluate((button) => {
      (button as HTMLButtonElement).click();
      (button as HTMLButtonElement).click();
    });
    await expect(page.locator("main")).toHaveAttribute(
      "data-chapter",
      "birthday",
    );
    await page.locator(".pull").waitFor();
    await capture("curtains");
    await press("Open the curtains");
    await page.locator(".invitation button:enabled").waitFor();
    await capture("birthday");
    await press(copy.chocolate.title);
    await page.locator(".game-copy").waitFor();
    await capture("intro");
    await press(copy.chocolate.start);
    await page.locator(".chocolate.play").waitFor();
    if (touch) {
      const session = await page.context().newCDPSession(page);
      for (const [type, x] of [
        ["touchStart", 0.2],
        ["touchMove", 0.41],
        ["touchMove", 0.65],
        ["touchMove", 0.82],
        ["touchEnd", 0],
      ] as const) {
        await page.waitForTimeout(type === "touchEnd" ? 120 : 42);
        await session.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: x ? [{ x: width * x, y: height * 0.6 }] : [],
        });
      }
      await session.detach();
      // Allow the touchscreen to settle after the synthetic swipe.
      await page.waitForTimeout(150);
    } else await page.mouse.move(width * 0.82, height * 0.6);
    await expect
      .poll(() =>
        page
          .locator(".runner")
          .evaluate((n) => n.getBoundingClientRect().x + n.clientWidth / 2),
      )
      .toBeGreaterThan(width * 0.68);
    await capture("game");
    await press(copy.chocolate.skip);
    await page.locator(".gift-row").waitFor();
    await capture("gifts");
    for (const i of [1, 3, 2]) {
      await press(copy.gifts.open + " " + i);
      await page.getByRole("dialog").waitFor();
      if (i === 2) await capture("card");
      await press(copy.gifts.close);
    }
    await press(copy.cake.next);
    await page.locator(".shortcake").waitFor();
    await capture("cake");
    await press(copy.cake.blow);
    await press(copy.cake.read);
    await page.locator(".personal-letter").waitFor();
    await capture("letter");
    await press(copy.ending.next);
    await press("Star 3");
    await capture("night");
    await press(copy.ending.replay);
    await expect(page.locator(".door")).toHaveCount(1);
    expect(errors).toEqual([]);
    const sheet = await browser.newPage({
      viewport: {
        width: width < 600 ? 800 : 1120,
        height: width < 600 ? 1050 : 720,
      },
    });
    await sheet.evaluate(async (urls) => {
      document.body.style.cssText =
        "display:grid;grid-template-columns:repeat(4,1fr);margin:0;background:#333";
      await Promise.all(
        urls.map((url) => {
          const image = new Image();
          image.style.cssText = "width:100%;height:33.33vh;object-fit:contain";
          image.src = "data:image/jpeg;base64," + url;
          document.body.append(image);
          return image.decode();
        }),
      );
    }, shots);
    await sheet.screenshot({ path: info.outputPath("review.jpg") });
    await sheet.close();
    await page.close();
  });
}
