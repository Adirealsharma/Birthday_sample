import { birthdayConfig } from "../config/birthdayConfig";
const settings = birthdayConfig.audio;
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
  let track:
    | { path: string; source: AudioBufferSourceNode; level: GainNode }
    | undefined;
  let wanted = "",
    muteTimer = 0,
    duckTimer = 0,
    listening = false,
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
      chapter === "letter"
        ? settings.letterVolume
        : track?.path === settings.intro
          ? settings.introVolume
          : settings.musicVolume;
    fade(
      music,
      listening ? 0 : volume * (ducked ? settings.duckFactor : 1),
      listening || ducked ? 0.14 : 0.8,
    );
  }
  async function select() {
    if (!enabled || disposed) return;
    const path = revealed
      ? settings.tracks[chapter] || settings.primary
      : settings.intro;
    if (wanted === path) return;
    wanted = path;
    let actual = path;
    let buffer = await load(path);
    if (!buffer && path !== settings.intro) {
      actual = path === settings.primary ? settings.intro : settings.primary;
      buffer = await load(actual);
      if (!buffer) {
        actual = settings.intro;
        buffer = await load(actual);
      }
    }
    if (
      !buffer ||
      disposed ||
      !enabled ||
      wanted !== path ||
      track?.path === actual
    )
      return;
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
    source.start();
    fade(level, 1, settings.fadeSeconds);
    if (track) {
      fade(track.level, 0, settings.fadeSeconds);
      track.source.stop(ctx.currentTime + settings.fadeSeconds + 0.02);
      if (track.path !== settings.primary && track.path !== settings.intro)
        clips.delete(track.path);
    }
    track = { path, source, level };
    mix();
  }
  function visit(next: string) {
    chapter = next;
    if (next === "cottage") revealed = false;
    if (enabled && next === "birthday") void load(settings.primary);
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
    setListening(active: boolean) {
      listening = active;
      mix();
    },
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
