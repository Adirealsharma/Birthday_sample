import { useState } from "react";
import { Heart } from "lucide-react";
import { birthdayConfig as config } from "../config/birthdayConfig";
import Teddy from "../components/Teddy";
import Garden from "../components/Garden";
import { poses, type Pose } from "../animations/poses";
const steps: [Pose, string][] = [
  ["hold", "Say hello"],
  ["wave", "Hop together"],
  ["bounce", "Peekaboo!"],
  ["surprise", "Celebrate"],
  ["celebrate", "Take a breath"],
  ["idle", "Blink twice"],
  ["blink", "Tuck me in"],
  ["sleep", "Wake me up"],
];
export default function Cover() {
  const [i, set] = useState(0);
  const [pose, label] = steps[i];
  return (
    <>
      <Garden />
      <div className="ornament flex items-center gap-4" aria-hidden>
        <Heart size={21} fill="currentColor" />
      </div>
      <h1>
        {config.messages.birthday}
        <em>
          {config.recipientName === "you"
            ? "to You!"
            : config.recipientName + "!"}
        </em>
      </h1>
      <div className="portrait">
        <Teddy pose={pose} />
      </div>
      <p aria-live="polite">
        {i === 0 ? config.compliments[0] : poses[pose] + "…"}
      </p>
      <button
        autoFocus
        className="hello flex items-center justify-center gap-3 rounded-full"
        onClick={() => set((i + 1) % steps.length)}
      >
        <Heart size={20} fill="var(--cream)" strokeWidth={1.6} />
        {label}
      </button>
    </>
  );
}
