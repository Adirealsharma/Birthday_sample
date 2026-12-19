import { useAudio } from "../hooks/useAudio";
import { useState, useRef, useEffect } from "react";
import { Wind, Mail, RotateCcw, Heart } from "lucide-react";
import confetti from "canvas-confetti";
import { birthdayConfig as config } from "../config/birthdayConfig";
import { Lights } from "../assets/PartyArt";
import { lazy, Suspense } from "react";
import { CuriousTeddy } from "../components/Surprises";
import { useSequence } from "../animations/useSequence";
import { useStill } from "../hooks/useStill";
import "../styles/cake.css";

const CakeArt = lazy(() => import("../assets/CakeArt"));
const copy = config.cake;
export default function Cake({ next }: { next: () => void }) {
  const [round, reset] = useState(0);
  return (
    <Suspense fallback={<Heart aria-label={copy.next} />}>
      <Wish key={round} relight={() => reset((n) => n + 1)} next={next} />
    </Suspense>
  );
}
function Wish({ next, relight }: { next: () => void; relight: () => void }) {
  const room = useRef<HTMLDivElement>(null);
  const burst = useRef<ReturnType<typeof confetti.create> | null>(null);
  const [phase, setPhase] = useState<"lit" | "clap" | "cheer" | "done">("lit");
  const { playing, start } = useSequence(() => setPhase("done"));
  const still = useStill();
  useEffect(() => () => burst.current?.reset(), []);
  useEffect(() => {
    if (still) burst.current?.reset();
  }, [still]);
  const { playEffect } = useAudio();
  function wish() {
    playEffect("blow");
    const root = room.current!;
    const find = (s: string) => root.querySelectorAll(s);
    start((t) => {
      t.to(find(".ember"), {
        scale: 0,
        opacity: 0,
        transformOrigin: "50% 65%",
        duration: 0.45,
        stagger: 0.16,
        ease: "power2.in",
      });
      find(".smoke").forEach((trail, i) => {
        const when = 0.36 + i * 0.16;
        t.fromTo(
          trail,
          { strokeDasharray: "90", strokeDashoffset: 90, opacity: 0.8 },
          { strokeDashoffset: 0, duration: 0.65 },
          when,
        ).to(
          trail,
          { opacity: 0, y: -32, x: i % 2 ? 7 : -9, duration: 0.83 },
          when + 0.36,
        );
      });
      t.to(find(".nightfall"), { opacity: 0.43, duration: 0.65 }, 0.75)
        .to(find(".nightfall"), { opacity: 0, duration: 0.8 }, 1.54)
        .call(
          () => {
            if (still || t.progress() === 1) return;
            setPhase("clap");
            const fire = (burst.current = confetti.create(
              root.querySelector("canvas")!,
              { resize: true },
            ));
            const options = {
              origin: { x: 0.61, y: 0.57 },
              spread: 112,
              disableForReducedMotion: true,
              ticks: 118,
              startVelocity: Math.min(innerHeight * 0.044, 39),
            };
            void fire({
              ...options,
              particleCount: 52,
              colors: ["#f8afab", "#ffe1a7", "#ffeec5", "#abccae"],
            });
            void fire({
              ...options,
              particleCount: 30,
              shapes: ["star"],
              scalar: 1.15,
              colors: ["#ffcd59", "#fff0a5"],
              gravity: 0.65,
            });
          },
          [],
          1.6,
        )
        .call(() => setPhase("cheer"), [], 2.58)
        .to(find(".wish-title"), { opacity: 0, duration: 0.3 }, 2.96);
    });
  }
  const done = phase === "done";
  return (
    <div className={"wish-room " + phase} ref={room}>
      <Lights />
      <h1
        key={String(done)}
        aria-live="polite"
        className="wish-title"
        data-size={done ? copy.prompt : copy.blessing}
      >
        <span>{done ? copy.blessing : copy.prompt}</span>
      </h1>
      <div className="dessert">
        <div className="cloth" aria-hidden />
        <div className="cake-bear">
          <CuriousTeddy
            disabled={playing}
            pose={phase === "cheer" || done ? "celebrate" : "idle"}
          />
        </div>
        <CakeArt />
      </div>
      <div className="wish-actions">
        {done ? (
          <>
            <button className="hello rounded-full" autoFocus onClick={next}>
              <Mail size={20} />
              {copy.read}
            </button>
            <button className="relight" onClick={relight}>
              <RotateCcw size={16} />
              {copy.relight}
            </button>
          </>
        ) : (
          <button
            autoFocus
            disabled={playing}
            className="hello rounded-full"
            onClick={wish}
          >
            <Wind size={21} />
            {copy.blow}
          </button>
        )}
      </div>
      <div className="nightfall" aria-hidden />
      <canvas aria-hidden />
    </div>
  );
}
