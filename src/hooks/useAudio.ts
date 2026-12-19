import { createContext, useContext } from "react";
import type { Effect } from "../audio/player";
export const SoundContext = createContext<{
  enabled: boolean;
  setListening: (active: boolean) => void;
  toggle: () => void;
  playEffect: (name: Effect) => void;
  beginBirthday: () => void;
} | null>(null);
export function useAudio() {
  const audio = useContext(SoundContext);
  if (!audio) throw new Error("useAudio requires AudioProvider");
  return audio;
}
