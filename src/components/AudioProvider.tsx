import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { SoundContext } from "../hooks/useAudio";
import { createPlayer, type CakeMusic } from "../audio/player";
import { birthdayConfig } from "../config/birthdayConfig";
const settings = birthdayConfig.audio;
function preference() {
  try {
    return localStorage.getItem(settings.preferenceKey) === "on";
  } catch {
    return false;
  }
}
export default function AudioProvider({
  chapter,
  children,
}: {
  chapter: string;
  children: ReactNode;
}) {
  const player = useRef<ReturnType<typeof createPlayer> | null>(null);
  const cakeMusic = useRef<CakeMusic>("story");
  const revealed = useRef(false);
  const [enabled, setEnabled] = useState(preference);
  const [error, setError] = useState(false);
  useLayoutEffect(() => {
    if (chapter === "cottage") {
      revealed.current = false;
      cakeMusic.current = "story";
    }
    player.current?.visit(chapter);
  }, [chapter]);
  useEffect(
    () => () => {
      player.current?.dispose();
      player.current = null;
    },
    [],
  );
  function unlock() {
    try {
      if (!player.current) {
        const audio = createPlayer();
        player.current = audio;
        audio.visit(chapter);
        audio.setCakeMusic(cakeMusic.current);
        if (revealed.current) audio.reveal();
      }
      const audio = player.current;
      void audio.enable().catch(() => {
        if (player.current === audio) {
          audio.mute();
          setEnabled(false);
          setError(true);
        }
      });
    } catch {
      setEnabled(false);
      setError(true);
    }
  }
  useEffect(() => {
    if (!enabled) return;
    // A saved preference alone never creates a context. Native clicks include keyboard activations.
    function interaction(e: MouseEvent) {
      if (
        e.isTrusted &&
        e.target instanceof Element &&
        !e.target.closest("[data-audio-toggle]")
      )
        unlock();
    }
    document.addEventListener("click", interaction, true);
    return () => document.removeEventListener("click", interaction, true);
  }, [enabled, chapter]);
  function toggle() {
    setError(false);
    setEnabled(!enabled);
    if (enabled) player.current?.mute();
    else unlock();
    try {
      localStorage.setItem(settings.preferenceKey, enabled ? "off" : "on");
    } catch {
      /* Private browsing */
    }
  }
  return (
    <SoundContext.Provider
      value={{
        enabled,
        toggle,
        setCakeMusic: (mode) => {
          cakeMusic.current = mode;
          player.current?.setCakeMusic(mode);
        },
        playEffect: (name) => {
          void player.current?.effect(name);
        },
        beginBirthday: () => {
          revealed.current = true;
          player.current?.reveal();
        },
      }}
    >
      {children}
      <span className="sr-only" aria-live="polite">
        {error ? settings.unavailable : ""}
      </span>
    </SoundContext.Provider>
  );
}
