import { useAudio } from "../hooks/useAudio";
import { useState, useRef, useEffect } from "react";
import { useBlowing } from "../hooks/useBlowing";
import { Mic, MicOff, Wind, Mail, RotateCcw, Heart } from "lucide-react";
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
  const { playEffect, setCakeMusic } = useAudio();
  const mic = useBlowing(room, () => wish(false));
  function wish(manual: boolean) {
    if (playing) return;
    if (manual) {
      setCakeMusic("waiting");
      mic.stop();
      playEffect("blow");
    }
    const root = room.current!;
    const find = (s: string) => root.querySelectorAll(s);
    start((t) => {
      const remaining = manual ? 5 - mic.out : 0;
      for (let i = 1; i <= remaining; i++) {
        t.call(() => mic.setOut(mic.out + i), [], 0.12 + i * 0.16);
      }
      const dark = 0.12 + remaining * 0.16;
      t.to(find(".nightfall"), { opacity: 0.43, duration: 0.5 }, dark)
        .to(find(".nightfall"), { opacity: 0, duration: 0.8 }, dark + 0.72)
        .call(
          () => {
            setCakeMusic("celebration");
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
          dark + 0.18,
        )
        .call(() => setPhase("cheer"), [], dark + 1.16)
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
            disabled={playing || mic.active}
            pose={phase === "cheer" || done ? "celebrate" : "idle"}
          />
        </div>
        <CakeArt out={mic.out} />
      </div>
      <div className="wish-actions">
        {done ? (
          <>
            <button
              className="hello rounded-full"
              autoFocus
              onClick={() => {
                setCakeMusic("reading");
                next();
              }}
            >
              <Mail size={20} />
              {copy.read}
            </button>
            <button
              className="relight"
              onClick={() => {
                setCakeMusic("waiting");
                relight();
              }}
            >
              <RotateCcw size={16} />
              {copy.relight}
            </button>
          </>
        ) : (
          <>
            {mic.supported && (
              <button
                className="hello rounded-full"
                disabled={playing}
                onClick={mic.active ? mic.stop : mic.listen}
              >
                {mic.active ? <MicOff size={19} /> : <Mic size={19} />}
                {(mic.status === "listening" || mic.status === "silent") && (
                  <span className="mic-level" aria-hidden="true">
                    <i />
                  </span>
                )}
                {mic.active ? copy.stopMic : copy.mic}
              </button>
            )}
            <button
              autoFocus
              disabled={playing}
              className={mic.supported ? "relight" : "hello rounded-full"}
              onClick={() => wish(true)}
            >
              <Wind size={19} />
              {copy.blow}
            </button>
            <small role="status">{copy.hints[mic.status]}</small>
          </>
        )}
      </div>
      <div className="nightfall" aria-hidden />
      <canvas aria-hidden />
    </div>
  );
}
