import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { breathMeter } from "../audio/breath";
import { useAudio } from "./useAudio";

type Status =
  | "idle"
  | "asking"
  | "calibrating"
  | "listening"
  | "denied"
  | "unavailable"
  | "silent"
  | "quiet";
export function useBlowing(
  room: RefObject<HTMLDivElement | null>,
  finish: () => void,
) {
  const { setListening } = useAudio();
  const onComplete = useRef(finish);
  useLayoutEffect(() => {
    onComplete.current = finish;
  }, [finish]);
  const [status, setStatus] = useState<Status>("idle");
  const [out, setOut] = useState(0);
  const cleanup = useRef<(() => void) | null>(null);
  const supported = !!(
    window.isSecureContext &&
    window.AudioContext &&
    navigator.mediaDevices?.getUserMedia
  );
  const active =
    status === "asking" ||
    status === "calibrating" ||
    status === "listening" ||
    status === "silent";
  function stop() {
    cleanup.current?.();
    setStatus("idle");
  }
  useEffect(() => {
    function hide() {
      if (document.hidden) stop();
    }
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", stop);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", stop);
      cleanup.current?.();
    };
  }, []);
  async function listen() {
    if (cleanup.current || !supported) return;
    let ctx: AudioContext | undefined,
      stream: MediaStream | undefined,
      source: MediaStreamAudioSourceNode | undefined;
    let frame = 0,
      timer = 0,
      closed = false;
    function close() {
      if (closed) return;
      closed = true;
      cleanup.current = null;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
      source?.disconnect();
      if (ctx) void ctx.close().catch(() => {});
      room.current?.style.removeProperty("--wind");
      room.current?.style.removeProperty("--mic-level");
      setListening(false);
    }
    function fail(reason: Status) {
      if (closed) return;
      close();
      setStatus(reason);
    }
    cleanup.current = close;
    setStatus("asking");
    setListening(true);
    try {
      const context = (ctx = new AudioContext());
      // Both calls originate in the button gesture, including on mobile Safari.
      const ready = context.resume().catch(() => fail("unavailable"));
      timer = window.setTimeout(() => fail("quiet"), 30000);
      const input = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false,
      });
      // A permission prompt may resolve after cancellation or navigation.
      if (closed) {
        input.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = input;
      const track = input.getAudioTracks()[0];
      if (!track || track.readyState === "ended") return fail("unavailable");
      track.addEventListener("ended", () => fail("unavailable"), {
        once: true,
      });
      await ready;
      if (closed) return;
      const analyser = context.createAnalyser();
      source = context.createMediaStreamSource(input);
      source.connect(analyser); // No connection to the speakers.
      const meter = breathMeter(analyser);
      setStatus("calibrating");
      const begin = performance.now();
      let last = begin,
        wind = 0,
        steady = 0,
        gap = 0,
        silent = 0,
        showSilent = false,
        progress = 0,
        exhausted = out,
        listening = false;
      function tick(now: number) {
        if (closed) return;
        const dt = Math.min(65, Math.max(0, now - last));
        last = now;
        if (now - begin < 1050) {
          if (now - begin > 240) meter(true);
        } else {
          if (!listening) {
            listening = true;
            setStatus("listening");
          }
          const { strength, level } = meter(false);
          room.current?.style.setProperty("--mic-level", level.toFixed(3));
          silent = level < 0.035 ? silent + dt : 0;
          if (showSilent !== silent > 2200) {
            showSilent = silent > 2200;
            setStatus(showSilent ? "silent" : "listening");
          }
          wind += (strength - wind) * (1 - Math.exp(-dt / 85));
          room.current?.style.setProperty("--wind", wind.toFixed(3));
          // Brief gaps between noisy frames are common on processed phone inputs.
          gap = strength ? 0 : gap + dt;
          if (gap > 130) {
            steady = 0;
            progress = 0;
          }
          if (strength) {
            steady += dt;
            if (steady >= 165) progress += dt * (0.72 + 0.55 * strength);
          }
          if (progress >= 128) {
            progress -= 128;
            setOut(++exhausted);
            if (exhausted === 5) {
              close();
              setStatus("idle");
              onComplete.current();
              return;
            }
          }
        }
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    } catch (error) {
      fail(
        error instanceof DOMException && error.name === "NotAllowedError"
          ? "denied"
          : "unavailable",
      );
    }
  }
  return { active, supported, status, out, setOut, stop, listen };
}
