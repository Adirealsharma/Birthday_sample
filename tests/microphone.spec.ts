import { chromium, test, expect, type Page } from "@playwright/test";
import { birthdayConfig as config } from "../src/config/birthdayConfig";
const copy = config.cake;
declare global {
  interface Window {
    requests: number;
    steps: number[];
    capture: MediaStream;
    generator: AudioContext;
    wind: GainNode;
    tone: GainNode;
    pending?: () => void;
  }
}
async function cake(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const name of [
    "Knock on the door",
    "Open the letter",
    "See my surprise",
    "Open the curtains",
    config.chocolate.title,
    config.chocolate.skip,
  ]) {
    await page.getByRole("button", { name }).click();
  }
  for (const i of [1, 2, 3]) {
    await page
      .getByRole("button", { name: config.gifts.open + " " + i })
      .click();
    await page.getByText(config.gifts.close).click();
  }
  await page.getByText(copy.next).click();
  await expect(page.getByText(copy.blow)).toBeVisible();
}
test.use({
  viewport: { width: 320, height: 568 },
  hasTouch: true,
  isMobile: true,
});
for (const mode of [
  "listen",
  "soft",
  "rumble",
  "filtered",
  "deny",
  "late",
  "missing",
] as const) {
  test("candle microphone " + mode, async ({ page }, info) => {
    test.setTimeout(65000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript((mode) => {
      window.requests = 0;
      if (mode === "missing") {
        Object.defineProperty(navigator, "mediaDevices", { value: undefined });
        return;
      }
      navigator.mediaDevices.getUserMedia = async () => {
        window.requests++;
        if (mode === "deny")
          throw new DOMException("Denied", "NotAllowedError");
        // Real Web Audio pipeline, with a generated stream instead of hardware input.
        const ctx = (window.generator = new AudioContext());
        const output = ctx.createMediaStreamDestination();
        const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const data = buf.getChannelData(0);
        let seed = 7;
        for (let i = 0; i < data.length; i++) {
          seed = (seed * 16807) % 2147483647;
          data[i] = seed / 1073741824 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        noise.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = mode === "filtered" ? "highpass" : "lowpass";
        filter.frequency.value = mode === "rumble" ? 260 : 1850;
        window.wind = ctx.createGain();
        window.wind.gain.value = mode === "listen" ? 0.025 : 0.001;
        noise.connect(filter).connect(window.wind).connect(output);
        noise.start();
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = 205;
        window.tone = ctx.createGain();
        window.tone.gain.value = 0;
        osc.connect(window.tone).connect(output);
        osc.start();
        window.capture = output.stream;
        if (mode === "late")
          await new Promise<void>((resolve) => (window.pending = resolve));
        return output.stream;
      };
    }, mode);
    await cake(page);
    if (mode === "soft") {
      await page.evaluate(() => {
        window.loops = [];
        const start = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function (...args) {
          if (this.loop && this.context !== window.generator)
            window.loops.push(args[1] ?? 0);
          start.apply(this, args);
        };
      });
      await page.getByLabel(config.audio.enable).tap();
      await expect.poll(() => page.evaluate(() => window.loops)).toEqual([0]);
      await page.waitForTimeout(450);
    }
    expect(await page.evaluate(() => window.requests)).toBe(0);
    const track = () =>
      page.evaluate(() => window.capture.getAudioTracks()[0].readyState);
    if (mode === "missing")
      await expect(page.getByText(copy.mic)).toHaveCount(0);
    else await page.getByText(copy.mic).tap();
    if (mode === "deny")
      await expect(page.getByText(copy.hints.denied)).toBeVisible();
    if (mode === "soft" || mode === "filtered" || mode === "rumble") {
      await expect(page.getByText(copy.hints.listening)).toBeVisible();
      await page.waitForTimeout(500);
      await expect(page.locator(".spent")).toHaveCount(0);
      await page.evaluate((mode) => {
        window.wind.gain.value = mode === "soft" ? 0.032 : 0.22;
      }, mode);
      await expect(page.locator(".spent")).toHaveCount(5, { timeout: 3600 });
      expect(await track()).toBe("ended");
      if (mode === "soft") {
        await expect
          .poll(() => page.evaluate(() => window.loops))
          .toEqual([0, 0]);
        await page.getByText(copy.read).click();
        await expect
          .poll(() => page.evaluate(() => window.loops[2]))
          .toBeGreaterThan(0.3);
        await expect(page.getByText(config.senderName)).toBeVisible();
        expect(errors).toEqual([]);
        return;
      }
      await page.getByText(copy.relight).click();
    }
    if (mode === "listen") {
      await expect(page.getByText(copy.hints.listening)).toBeVisible();
      await page.screenshot({ path: info.outputPath("listening.jpg") });
      await page.evaluate(() => {
        window.tone.gain.value = 0.28;
        const t = window.generator.currentTime;
        window.wind.gain.setValueAtTime(0.55, t + 0.77);
        window.tone.gain.setValueAtTime(0, t + 0.77);
        window.wind.gain.setValueAtTime(0.025, t + 0.86);
      });
      await page.waitForTimeout(1300);
      await expect(page.locator(".spent")).toHaveCount(0);
      await page.evaluate(() => {
        window.steps = [];
        const observer = new MutationObserver(() => {
          const count = document.querySelectorAll(".spent").length;
          if (count !== window.steps.at(-1)) window.steps.push(count);
          if (count === 5) observer.disconnect();
        });
        observer.observe(document.querySelector(".shortcake")!, {
          attributes: true,
          attributeFilter: ["class"],
          subtree: true,
        });
        window.wind.gain.value = 0.55;
      });
      await expect
        .poll(() => page.evaluate(() => window.steps))
        .toEqual([1, 2, 3, 4, 5]);
      await expect(page.locator(".spent")).toHaveCount(5);
      expect(await track()).toBe("ended");
      await expect(page.getByText(copy.blessing)).toBeVisible();
      await page.getByText(copy.relight).click();
      await expect(page.locator(".burning")).toHaveCount(5);
      await page.getByText(copy.mic).tap();
      await page.evaluate(() => {
        window.wind.gain.value = 0;
      });
      await expect(page.getByText(copy.hints.silent)).toBeVisible();
      await page.getByText(copy.stopMic).tap();
      expect(await track()).toBe("ended");
    }
    await page.getByText(copy.blow).tap();
    await expect(page.getByText(copy.blessing)).toBeVisible();
    if (mode === "late") {
      await page.evaluate(() => window.pending?.());
      await expect.poll(track).toBe("ended");
    }
    await page.getByText(copy.read).click();
    await expect(page.getByText(config.senderName)).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("native virtual microphone stops before the birthday song", async ({
  baseURL,
}) => {
  test.setTimeout(70000);
  const browser = await chromium.launch({
    channel: "chromium",
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  });
  try {
    const page = await browser.newPage({
      baseURL,
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    await page.addInitScript(() => {
      window.levels = [];
      const create = AudioContext.prototype.createGain;
      AudioContext.prototype.createGain = function () {
        const gain = create.call(this);
        window.levels.push(gain);
        return gain;
      };
      const source = AudioContext.prototype.createMediaStreamSource;
      AudioContext.prototype.createMediaStreamSource = function (stream) {
        window.capture = stream;
        return source.call(this, stream);
      };
    });
    await cake(page);
    await page.getByLabel(config.audio.enable).tap();
    const level = () => page.evaluate(() => window.levels[1]?.gain.value);
    await expect.poll(level).toBeCloseTo(config.audio.musicVolume);
    await page.getByText(copy.mic).tap();
    await expect(page.getByText(copy.hints.listening)).toBeVisible();
    await expect.poll(level).toBeCloseTo(0);
    await page.waitForTimeout(900);
    await expect(page.locator(".spent")).toHaveCount(0);
    const state = () =>
      page.evaluate(() => window.capture.getAudioTracks()[0].readyState);
    expect(await state()).toBe("live");
    await page.getByText(copy.blow).tap();
    await expect.poll(state).toBe("ended");
    await expect.poll(level).toBeCloseTo(config.audio.birthdayVolume);
    await expect(page.getByText(copy.blessing)).toBeVisible();
  } finally {
    await browser.close();
  }
});
