import { birthdayConfig } from "../config/birthdayConfig";
const settings = birthdayConfig.audio;
export type CakeMusic = "story" | "waiting" | "celebration" | "reading";
export type Effect = keyof typeof settings.effects;

// Keep the music transport independent from short cues and the master mute.
export function createPlayer() {
  const ctx = new AudioContext();
  const master = ctx.createGain(),
    music = ctx.createGain();
  master.gain.value = 0;
  music.gain.value = settings.introVolume;
  music.connect(master).connect(ctx.destination);
  const clips = new Map<string, Promise<AudioBuffer | null>>();
  const active = new Set<AudioBufferSourceNode>();
  let chapter = "cottage",
    revealed = false,
    enabled = false,
    disposed = false;
  let cakeMusic: CakeMusic = "story";
  let saved: { path: string; offset: number } | undefined;
  let track:
    | {
        path: string;
        source: AudioBufferSourceNode;
        level: GainNode;
        startedAt: number;
        offset: number;
      }
    | undefined;
  let wanted = "",
    muteTimer = 0,
    duckTimer = 0,
    ducked = false,
    lastCue = -Infinity,
    epoch = 0;

  function load(path: string) {
    const cached = clips.get(path);
    if (cached) return cached;
    const pending = fetch(path, { mode: "same-origin" })
      .then(async (response) => {
        if (!response.ok || disposed) return null;
        return ctx.decodeAudioData(await response.arrayBuffer());
      })
      .catch(() => null);
    clips.set(path, pending);
    return pending;
  }
  function fade(node: GainNode, value: number, seconds: number) {
    const t = ctx.currentTime,
      param = node.gain;
    const current = param.value;
    param.cancelScheduledValues(t);
    param.setValueAtTime(current, t);
    param.linearRampToValueAtTime(value, t + seconds);
  }
  function mix() {
    const volume =
      cakeMusic === "waiting"
        ? 0
        : cakeMusic === "celebration"
          ? settings.birthdayVolume
          : chapter === "letter"
            ? settings.letterVolume
            : track?.path === settings.intro
              ? settings.introVolume
              : settings.musicVolume;
    const lower = ducked && cakeMusic !== "celebration";
    fade(
      music,
      volume * (lower ? settings.duckFactor : 1),
      cakeMusic === "waiting" || cakeMusic === "celebration"
        ? 0.045
        : lower
          ? 0.14
          : 0.8,
    );
  }

  function retire(seconds: number) {
    if (!track) return;
    const { source, level, path } = track;
    track = undefined;
    if (seconds) fade(level, 0, seconds);
    source.stop(ctx.currentTime + seconds);
    if (
      path !== settings.primary &&
      path !== settings.intro &&
      path !== settings.birthday
    )
      clips.delete(path);
  }

  function setCakeMusic(mode: CakeMusic) {
    if (cakeMusic === mode) return;
    cakeMusic = mode;
    // A microphone session can end before the celebration. Only the letter
    // action releases this hold, including after a denied or cancelled request.
    if (mode === "waiting") {
      wanted = "";
      if (track && track.path !== settings.birthday) {
        const { path, startedAt, offset, source } = track;
        saved = {
          path,
          offset:
            (offset + ctx.currentTime - startedAt) % source.buffer!.duration,
        };
      }
      retire(enabled ? 0.075 : 0);
    }
    if (mode === "reading" && !enabled) retire(0);
    mix();
    void select();
  }
  async function select() {
    if (!enabled || disposed || cakeMusic === "waiting") return;
    const celebrating = cakeMusic === "celebration";
    const returning =
      cakeMusic === "reading" && (chapter === "cake" || chapter === "letter");
    const path = celebrating
      ? settings.birthday
      : returning
        ? settings.primary
        : revealed
          ? settings.tracks[chapter] || settings.primary
          : settings.intro;
    if (wanted === path) return;
    wanted = path;
    let actual = path;
    let buffer = await load(path);
    // A missing birthday recording must never start the main song early.
    if (!buffer && !celebrating && path !== settings.intro) {
      actual = path === settings.primary ? settings.intro : settings.primary;
      buffer = await load(actual);
      if (!buffer) {
        actual = settings.intro;
        buffer = await load(actual);
      }
    }
    if (disposed || !enabled || wanted !== path || track?.path === actual)
      return;
    if (!buffer) {
      if (returning) retire(settings.letterCrossfade);
      return;
    }
    const source = ctx.createBufferSource(),
      level = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    level.gain.value = 0;
    source.connect(level).connect(music);
    source.onended = () => {
      source.disconnect();
      level.disconnect();
    };
    const offset = returning && saved?.path === actual ? saved.offset : 0;
    if (returning) saved = undefined;
    const seconds = celebrating
      ? 0.07
      : returning
        ? settings.letterCrossfade
        : settings.fadeSeconds;
    const startedAt = ctx.currentTime;
    source.start(startedAt, offset);
    fade(level, 1, seconds);
    retire(seconds);
    track = { path: actual, source, level, startedAt, offset };
    mix();
  }
  function visit(next: string) {
    if (next === "cottage" && chapter !== "cottage" && !enabled) retire(0);
    chapter = next;
    if (next === "cottage") {
      revealed = false;
      saved = undefined;
      cakeMusic = "story";
    }
    if (enabled && next === "birthday") void load(settings.primary);
    if (enabled && (next === "gifts" || next === "cake"))
      void load(settings.birthday);
    mix();
    void select();
  }
  function enable() {
    const resumed = ctx.state === "running" ? Promise.resolve() : ctx.resume();
    if (!enabled) {
      enabled = true;
      clearTimeout(muteTimer);
      fade(master, 1, 0.18);
      for (const cue of Object.values(settings.effects)) void load(cue.path);
      visit(chapter);
    }
    return resumed;
  }
  function mute() {
    enabled = false;
    wanted = "";
    epoch++;
    fade(master, 0, 0.08);
    for (const source of active) source.stop(ctx.currentTime + 0.09);
    muteTimer = window.setTimeout(() => {
      if (!enabled && !disposed) void ctx.suspend().catch(() => {});
    }, 130);
  }
  async function effect(name: Effect) {
    if (!enabled || disposed) return;
    const now = performance.now(),
      version = epoch;
    if ((name === "squeak" || name === "pop") && now - lastCue < 100) return;
    lastCue = now;
    const cue = settings.effects[name],
      buffer = await load(cue.path);
    if (
      !buffer ||
      disposed ||
      !enabled ||
      version !== epoch ||
      performance.now() - now > 550
    )
      return;
    if (cue.duckMs) {
      clearTimeout(duckTimer);
      ducked = true;
      mix();
      duckTimer = window.setTimeout(() => {
        ducked = false;
        mix();
      }, cue.duckMs);
    }
    const source = ctx.createBufferSource(),
      gain = ctx.createGain();
    gain.gain.value = cue.volume;
    source.buffer = buffer;
    source.connect(gain).connect(master);
    active.add(source);
    source.onended = () => {
      active.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start();
  }
  function dispose() {
    disposed = true;
    clearTimeout(muteTimer);
    clearTimeout(duckTimer);
    clips.clear();
    void ctx.close().catch(() => {});
  }
  return {
    setCakeMusic,
    enable,
    mute,
    visit,
    effect,
    dispose,
    reveal() {
      if (revealed) return;
      revealed = true;
      void select();
      void effect("reveal");
    },
  };
}
