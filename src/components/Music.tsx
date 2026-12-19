import { Volume2, VolumeX } from "lucide-react";
import { useAudio } from "../hooks/useAudio";
import { birthdayConfig } from "../config/birthdayConfig";
export default function Music() {
  const { enabled, toggle } = useAudio();
  const label = enabled
    ? birthdayConfig.audio.mute
    : birthdayConfig.audio.enable;
  const Icon = enabled ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      data-audio-toggle
      className="motion sound z-20 grid place-items-center rounded-full"
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      <Icon size={18} aria-hidden />
    </button>
  );
}
