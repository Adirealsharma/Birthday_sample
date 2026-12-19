import { test, expect } from "@playwright/test";
import { birthdayConfig as c } from "../src/config/birthdayConfig";

declare global {
  interface Window {
    loops: number[];
    cues: number[];
    levels: GainNode[];
  }
}
for (const missing of [false, true]) {
  test(
    missing
      ? "missing music and effects leave the story playable"
      : "sound opt-in, reveal, looping transport and letter mix",
    async ({ page }) => {
      test.setTimeout(90000);
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(() => {
        window.loops = [];
        window.cues = [];
        window.levels = [];
        const start = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function (...args) {
          if (this.buffer)
            (this.loop ? window.loops : window.cues).push(this.buffer.duration);
          start.apply(this, args);
        };
        const gain = AudioContext.prototype.createGain;
        AudioContext.prototype.createGain = function () {
          const node = gain.call(this);
          window.levels.push(node);
          return node;
        };
      });
      if (missing) {
        for (const path of [c.audio.primary, c.audio.effects.paper.path])
          await page.route("**" + path, (r) => r.fulfill({ status: 404 }));
      }
      const press = (name: string) =>
        page.getByRole("button", { name, exact: true }).press("Enter");
      const loops = () => page.evaluate(() => window.loops);
      const level = () => page.evaluate(() => window.levels[1]?.gain.value);
      await page.goto("/");
      expect(await page.evaluate(() => window.levels.length)).toBe(0);
      await press(c.audio.enable);
      await expect.poll(loops).toHaveLength(1);
      await page.reload();
      await expect(page.getByLabel(c.audio.mute)).toBeVisible();
      expect(await page.evaluate(() => window.levels.length)).toBe(0);
      await press("Knock on the door");
      await press("Open the letter");
      await press("See my surprise");
      await expect.poll(loops).toHaveLength(1);
      if (!missing) {
        await page.locator(".curtain-note").waitFor();
        const { width, height } = page.viewportSize()!;
        await page.mouse.move(width * 0.44, height * 0.45);
        await page.mouse.down();
        await page.mouse.move(width * 0.035, height * 0.45, { steps: 5 });
        await page.mouse.up();
        await expect(page.locator(".left-panel")).toHaveAttribute(
          "data-open",
          "true",
        );
        await page.mouse.move(width * 0.56, height * 0.45);
        await page.mouse.down();
        await page.mouse.move(width * 0.96, height * 0.45, { steps: 5 });
        expect(await loops()).toHaveLength(1);
        expect(await page.evaluate(() => window.cues.length)).toBe(2);
        await page.mouse.up();
      } else await press("Open the curtains");
      await expect
        .poll(() => page.evaluate(() => window.cues.length))
        .toBe(missing ? 2 : 3);
      await press(c.chocolate.title);
      await press(c.chocolate.skip);
      if (!missing) {
        await expect.poll(async () => (await loops())[1]).toBeGreaterThan(100);
        await expect.poll(level).toBeCloseTo(c.audio.musicVolume);
      }
      for (let i = 1; i <= 3; i++) {
        await press(c.gifts.open + " " + i);
        if (i === 1) {
          await expect.poll(level).toBeLessThan(0.13);
          await press(c.audio.mute);
          await press(c.audio.enable);
        }
        await page.getByText(c.gifts.close).click();
      }
      await page.getByText(c.cake.next).click();
      await page.getByText(c.cake.blow).click();
      await page.getByText(c.cake.read).click();
      await expect.poll(level).toBeCloseTo(c.audio.letterVolume);
      await page.getByText(c.ending.next).click();
      await expect
        .poll(level)
        .toBeCloseTo(missing ? c.audio.introVolume : c.audio.musicVolume);
      expect(await loops()).toHaveLength(missing ? 1 : 2);
      await press(c.audio.mute);
      const count = await page.evaluate(() => window.cues.length);
      await press(c.easterEggs.hug.label);
      await expect(page.getByText(c.easterEggs.hug.message)).toBeVisible();
      expect(await page.evaluate(() => window.cues.length)).toBe(count);
      await page.reload();
      await expect(page.getByLabel(c.audio.enable)).toBeVisible();
      expect(errors).toEqual([]);
    },
  );
}
