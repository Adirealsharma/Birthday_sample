import { Heart, Sparkle } from "lucide-react";
import type { Pose } from "../animations/poses";
import { useEasterEggs } from "../hooks/useEasterEggs";
import Teddy from "./Teddy";
import "../styles/surprises.css";

export function Flecks({
  kind = "hearts",
}: {
  kind?: "hearts" | "petals" | "gold";
}) {
  return (
    <span className={"flecks " + kind} aria-hidden>
      {[-1, 1, -0.56, 0.68, 0.12, -0.9, 0.87].map((drift, i) => (
        <span
          key={i}
          style={{
            left: 50 + drift * 36 + "%",
            top: 40 + (i % 3) * 19 + "%",
            animationDelay: i * 0.14 + "s",
            rotate: drift * 24 + "deg",
          }}
        >
          {kind === "petals" ? (
            <i />
          ) : kind === "gold" ? (
            <Sparkle fill="currentColor" size={14 + (i % 3) * 5} />
          ) : (
            <Heart fill="currentColor" size={12 + (i % 3) * 4} />
          )}
        </span>
      ))}
    </span>
  );
}

export function Pettable({
  eggs,
  pose = "idle",
  disabled = false,
}: {
  eggs: ReturnType<typeof useEasterEggs>;
  pose?: Pose;
  disabled?: boolean;
}) {
  const shy = eggs.active === "attention";
  return (
    <button
      type="button"
      className="pettable"
      data-attention=""
      disabled={disabled}
      {...eggs.trigger("attention")}
    >
      <Teddy pose={shy ? "shy" : eggs.bashful ? "idle" : pose} />
      {shy && <Flecks />}
    </button>
  );
}

export function CuriousTeddy({
  pose,
  disabled = false,
}: {
  pose: Pose;
  disabled?: boolean;
}) {
  const eggs = useEasterEggs(disabled);
  return (
    <div className="curious">
      <Pettable eggs={eggs} pose={pose} disabled={disabled} />
      <span className="shy-note" role="status">
        {eggs.message}
      </span>
    </div>
  );
}

export function Blossom({
  eggs,
  disabled,
}: {
  eggs: ReturnType<typeof useEasterEggs>;
  disabled: boolean;
}) {
  const blooming = eggs.active === "flower";
  return (
    <button
      {...eggs.trigger("flower")}
      disabled={disabled}
      className={"blossom" + (blooming ? " blooming" : "")}
    >
      <svg viewBox="0 0 76 94" aria-hidden>
        <path
          d="M38 34Q31 71 42 92"
          fill="none"
          stroke="#587549"
          strokeWidth="5"
        />
        <path
          d="M38 79Q11 76 9 55Q30 55 38 79M38 84Q42 60 65 61Q64 80 38 84"
          fill="#94ad69"
          stroke="#5f7948"
          strokeWidth="2"
        />
        <g transform="translate(38 32)">
          <g className="petals-ring">
            {Array.from({ length: 8 }, (_, i) => (
              <ellipse
                key={i}
                cy="-15"
                stroke="#b46566"
                strokeWidth="1.7"
                fill={i % 2 ? "#ffb4bf" : "#ffdee0"}
                rx="10"
                ry="16"
                transform={"rotate(" + i * 45 + ")"}
              />
            ))}
            <circle r="11" fill="#ffd978" stroke="#af7142" strokeWidth="2" />
            <circle cx="-3" cy="-3" r="3" fill="#fff7c4" />
          </g>
        </g>
      </svg>
      {blooming && <Flecks kind="petals" />}
    </button>
  );
}

export function GoldenGift({
  eggs,
}: {
  eggs: ReturnType<typeof useEasterEggs>;
}) {
  return (
    <button
      className="small-gift"
      aria-haspopup="dialog"
      {...eggs.trigger("gift")}
    >
      <svg
        viewBox="0 0 80 86"
        aria-hidden
        stroke="#976026"
        strokeWidth="2.4"
        strokeLinejoin="round"
      >
        <defs>
          <linearGradient id="treasure">
            <stop stopColor="#dc902a" />
            <stop offset=".4" stopColor="#fff3a2" />
            <stop offset="1" stopColor="#edaa36" />
          </linearGradient>
        </defs>
        <ellipse
          cx="40"
          cy="79"
          rx="36"
          ry="6"
          fill="#78351840"
          stroke="none"
        />
        <rect
          x="10"
          y="34"
          width="60"
          height="44"
          rx="6"
          fill="url(#treasure)"
        />
        <rect
          x="6"
          y="23"
          width="68"
          height="16"
          rx="5"
          fill="url(#treasure)"
        />
        <path d="M35 24H45V78H35Z" fill="#ffedbb" />
        <path d="M40 24C0 27 20 -17 40 24C54 -17 81 23 40 24Z" fill="#ffd369" />
        <circle cx="40" cy="23" r="5" fill="#fff8c8" />
        <path d="M40 66C18 52 35 44 40 52C46 44 62 52 40 66" fill="#ec8a7e" />
      </svg>
      <Flecks kind="gold" />
    </button>
  );
}
