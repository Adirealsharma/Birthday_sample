import { useAudio } from "../hooks/useAudio";
import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { Heart, ArrowRight } from "lucide-react";
import { birthdayConfig as config } from "../config/birthdayConfig";
import { Lights, Decorations } from "../assets/PartyArt";
import { Pettable } from "../components/Surprises";
import { useEasterEggs } from "../hooks/useEasterEggs";
import { useSequence } from "../animations/useSequence";
import { useStill } from "../hooks/useStill";
import "../styles/party.css";

export default function Celebration({ next }: { next: () => void }) {
  const room = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const eggs = useEasterEggs(!ready);
  const { start, playing, skip } = useSequence(() => setReady(true));
  const still = useStill();
  useEffect(() => {
    if (ready)
      room.current
        ?.querySelector<HTMLButtonElement>(".invitation button")
        ?.focus({ preventScroll: true });
  }, [ready]);
  const burst = useRef<ReturnType<typeof confetti.create> | null>(null);
  const cancelled = useRef(false);
  useEffect(() => () => burst.current?.reset(), []);
  useEffect(() => {
    if (still) burst.current?.reset();
  }, [still]);
  const { beginBirthday } = useAudio();
  function reveal() {
    beginBirthday();
    const root = room.current!;
    const find = (s: string) => root.querySelectorAll(s);
    start((t) =>
      t
        .to(find(".pull"), { y: 25, opacity: 0, duration: 0.35 })
        .to(
          find(".drape"),
          { scaleX: 0.055, duration: 1.85, ease: "power3.inOut" },
          0.24,
        )
        .to(find(".shade"), { opacity: 0, duration: 1.5 }, 0.68)
        .to(
          find(".garland i"),
          { opacity: 1, duration: 0.15, stagger: 0.045 },
          0.94,
        )
        .fromTo(
          find(".salute"),
          { y: -28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.83 },
          1.46,
        )
        .fromTo(
          find(".guest"),
          { xPercent: -170, rotation: -15, opacity: 0 },
          {
            xPercent: 0,
            rotation: 0,
            opacity: 1,
            duration: 1,
            ease: "back.out(1.25)",
          },
          2.12,
        )
        .call(
          () => {
            if (still || cancelled.current || t.progress() === 1) return;
            const fire = (burst.current = confetti.create(
              root.querySelector("canvas")!,
              { resize: true },
            ));
            for (const left of [true, false])
              void fire({
                particleCount: innerWidth < 600 ? 36 : 68,
                angle: left ? 62 : 118,
                spread: 66,
                origin: { x: left ? 0.06 : 0.94, y: 0.72 },
                colors: ["#e98291", "#f5b94d", "#9eb69b", "#fff6da", "#cb91bb"],
                ticks: 134,
                startVelocity: Math.min(52, innerHeight * 0.062),
                scalar: 0.88,
                gravity: 1.04,
                disableForReducedMotion: true,
              });
          },
          [],
          3,
        )
        .to(find(".invitation"), { opacity: 1, y: 0, duration: 0.54 }, 4.36),
    );
  }
  return (
    <div className="party" ref={room}>
      <div className="floor" aria-hidden />
      <Lights />
      <Decorations />
      <Decorations right />
      <div className="salute" aria-hidden={!ready}>
        <h1>
          <span>
            {config.messages.birthday}
            {config.recipientName === "you" ? "" : ","}
          </span>{" "}
          <em>
            {config.recipientName === "you" ? "to you" : config.recipientName}!
          </em>
        </h1>
        <p>{config.messages.wish}</p>
      </div>
      <div className="guest" aria-hidden={!ready}>
        <Pettable pose="celebrate" disabled={!ready} eggs={eggs} />
      </div>
      <div className="invitation" aria-hidden={!ready}>
        <p aria-live="polite">{eggs.message ?? config.messages.invite}</p>
        <button
          className="hello rounded-full flex items-center justify-center gap-2"
          disabled={!ready}
          aria-describedby="birthday-wish"
          onClick={next}
        >
          {config.chocolate.title} <ArrowRight size={18} />
        </button>
      </div>
      {ready && (
        <span id="birthday-wish" className="sr-only">
          {config.messages.birthday}
          {config.recipientName === "you" ? "" : ","} {config.recipientName}!{" "}
          {config.messages.wish} {config.messages.invite}
        </span>
      )}
      <div className="shade" />
      <div className="drape left-panel" />
      <div className="drape right-panel" />
      <canvas aria-hidden />
      {!ready && (
        <button className="pull" autoFocus disabled={playing} onClick={reveal}>
          <Heart fill="#ffd489" size={56} strokeWidth={1.3} />
          Open the curtains
        </button>
      )}
      {playing && (
        <button
          autoFocus
          className="skip"
          onClick={() => {
            cancelled.current = true;
            burst.current?.reset();
            skip();
          }}
        >
          Skip
        </button>
      )}
    </div>
  );
}
