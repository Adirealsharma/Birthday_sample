import { useAudio } from "../hooks/useAudio";
import { useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import { useIsPresent } from "framer-motion";
import { birthdayConfig } from "../config/birthdayConfig";
const definitions = birthdayConfig.easterEggs;
type Reaction = Exclude<keyof typeof definitions, "replay">;

// One reaction per scene. Only native button activations count, never pointerdown or key repeats.
export function useEasterEggs(blocked = false) {
  const present = useIsPresent();
  const [active, setActive] = useState<Reaction | null>(null);
  const [bashful, setBashful] = useState(false);
  const taps = useRef({ count: 0, last: 0 });
  function reset() {
    taps.current.count = 0;
  }
  function clear() {
    reset();
    setActive(null);
  }
  useEffect(() => {
    if (blocked || !present) {
      clear();
      return;
    }
    if (!active) return;
    const duration = definitions[active].duration;
    if (!duration) return; // The keepsake remains open until dismissed.
    const timer = window.setTimeout(clear, duration);
    return () => window.clearTimeout(timer);
  }, [active, blocked, present]);
  useEffect(() => {
    const outside = (e: Event) => {
      if (!(
        e.target instanceof Element && e.target.closest("[data-attention]")
      ))
        reset();
    };
    document.addEventListener("click", outside, true);
    window.addEventListener("blur", reset);
    return () => {
      document.removeEventListener("click", outside, true);
      window.removeEventListener("blur", reset);
    };
  }, []);
  const { playEffect } = useAudio();
  function trigger(kind: Reaction): ButtonHTMLAttributes<HTMLButtonElement> {
    return {
      "aria-label": definitions[kind].label,
      "aria-disabled": blocked || !present || active !== null,
      onKeyDown: (e) => {
        if (e.repeat && (e.key === "Enter" || e.key === " "))
          e.preventDefault();
      },
      onBlur: reset,
      onClick: (e) => {
        if (blocked || active || !present || e.currentTarget.closest("[inert]"))
          return;
        if (kind === "hug" || kind === "gift") playEffect(kind);
        if (kind === "attention") {
          playEffect("squeak");
          const now = performance.now();
          const { interval, taps: required } = definitions.attention;
          const streak = taps.current;
          streak.count = now - streak.last <= interval ? streak.count + 1 : 1;
          streak.last = now;
          if (streak.count < required) return;
          setBashful(true);
        }
        reset();
        setActive(kind);
      },
    };
  }
  return {
    active: blocked || !present ? null : active,
    message: active && !blocked && present ? definitions[active].message : null,
    bashful,
    trigger,
    clear,
  };
}
