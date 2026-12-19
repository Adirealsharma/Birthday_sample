import { useAudio } from "../hooks/useAudio";
import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { RotateCcw, ArrowRight } from "lucide-react";
import {
  Chocolate,
  Catcher,
  Wonderland,
  types,
  type Kind,
} from "../assets/ChocolateArt";
import { birthdayConfig } from "../config/birthdayConfig";
import { useCatcher } from "../hooks/useCatcher";
import { useStill } from "../hooks/useStill";
import "../styles/chocolate.css";
const game = birthdayConfig.chocolate;
type Props = { next: () => void; paused: boolean };
export default function ChocolateCatcher(props: Props) {
  const [round, setRound] = useState(0);
  return (
    <Round
      key={round}
      {...props}
      replay={() => setRound((r) => r + 1)}
      restart={round > 0}
    />
  );
}
function Round({
  paused,
  next,
  replay,
  restart,
}: Props & { replay: () => void; restart: boolean }) {
  const [phase, setPhase] = useState<"intro" | "play" | "dance" | "done">(
    restart ? "play" : "intro",
  );
  const [items, setItems] = useState<Kind[]>([]);
  const [pop, setPop] = useState<{ points: number; key: number } | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useStill();
  const total = useRef(0);
  const { playEffect } = useAudio();
  const board = useCatcher(phase === "play", paused, still, (kind, points) => {
    playEffect("pop");
    total.current = Math.min(game.goal, total.current + points);
    setItems((list) =>
      [...list, ...Array<Kind>(points).fill(kind)].slice(0, game.goal),
    );
    setPop({ points, key: total.current });
    if (total.current >= game.goal) setPhase("dance");
  });
  useEffect(() => {
    if (!pop) return;
    const id = setTimeout(() => setPop(null), game.reactionMs);
    return () => clearTimeout(id);
  }, [pop]);
  useEffect(() => {
    if (phase !== "dance") return;
    if (still) {
      setPhase("done");
      return;
    }
    const fire = confetti.create(canvas.current!, { resize: true });
    const burst = setTimeout(() => {
      const heart = confetti.shapeFromPath({
        path: "M0 8C-17 -3 -5 -12 0 -5C5 -12 17 -3 0 8Z",
      });
      const options = {
        origin: { x: 0.5, y: 0.58 },
        spread: 125,
        ticks: 95,
        disableForReducedMotion: true,
      };
      void fire({
        ...options,
        particleCount: 64,
        colors: ["#eda4ab", "#ffe1a2", "#b8d5b0", "#fbc6ab"],
      });
      void fire({
        ...options,
        shapes: [heart],
        particleCount: 15,
        scalar: 1.6,
        colors: ["#884931", "#643329"],
      });
    }, game.burstMs);
    const finish = setTimeout(() => setPhase("done"), game.finishMs);
    return () => {
      clearTimeout(burst);
      clearTimeout(finish);
      fire.reset();
    };
  }, [phase, still]);
  const ending = phase === "dance" || phase === "done";
  return (
    <div className={"chocolate " + phase}>
      <Wonderland />
      <header>
        <h1>{game.title}</h1>
        {phase !== "intro" && (
          <div className="tally" role="status">
            <Chocolate kind="heart" />
            {items.length} / {game.goal}
          </div>
        )}
      </header>
      {phase === "intro" && (
        <div className="game-copy">
          <p>{game.opening}</p>
          <div className="assortment">
            {types.map((kind) => (
              <Chocolate key={kind} kind={kind} />
            ))}
          </div>
          <div>
            {game.instructions
              .replace("{goal}", String(game.goal))
              .replace("{bonus}", String(game.bonusPoints))}
          </div>
          <button
            autoFocus
            className="hello rounded-full"
            onClick={() => setPhase("play")}
          >
            {game.start}
          </button>
        </div>
      )}
      <svg className="absolute size-0" aria-hidden>
        <defs>
          {types.map((kind) => (
            <symbol key={kind} id={"sweet-" + kind} viewBox="0 0 64 64">
              <Chocolate kind={kind} />
            </symbol>
          ))}
        </defs>
      </svg>
      <div className="playfield" ref={board}>
        {Array.from(
          {
            length:
              Math.ceil(
                game.fallSeconds / game.reducedSpeed / game.spawnSeconds,
              ) *
                2 +
              2,
          },
          (_, i) => (
            <div key={i} hidden className="drop" aria-hidden>
              <svg viewBox="0 0 64 64">
                <use />
              </svg>
            </div>
          ),
        )}
        <div className="runner">
          <Catcher items={items} joy={!!pop || ending} />
          {pop && (
            <strong
              key={pop.key}
              className={
                "points " + (pop.points === game.bonusPoints ? "bonus" : "")
              }
            >
              +{pop.points}
            </strong>
          )}
        </div>
      </div>
      {phase === "play" && (
        <div className="controls">
          {paused ? (
            game.paused
          ) : (
            <>
              <span className="pointer-hint">{game.controls}</span>
              <span className="touch-hint">{game.drag}</span>
            </>
          )}
        </div>
      )}
      {phase === "done" && (
        <div className="prize">
          <p role="status">{game.secret}</p>
          <button autoFocus className="hello rounded-full" onClick={next}>
            {game.continue} <ArrowRight size={18} />
          </button>
          <button className="again" onClick={replay}>
            <RotateCcw size={16} />
            {game.replay}
          </button>
        </div>
      )}
      <canvas ref={canvas} aria-hidden />
      {!ending && (
        <button
          className="pass"
          onClick={next}
          onPointerUp={(event) => {
            // A touchscreen may suppress the compatibility click just after a drag.
            if (event.pointerType !== "touch" || !event.isPrimary) return;
            const { left, right, top, bottom } =
              event.currentTarget.getBoundingClientRect();
            if (
              event.clientX >= left &&
              event.clientX <= right &&
              event.clientY >= top &&
              event.clientY <= bottom
            )
              next();
          }}
        >
          {game.skip}
        </button>
      )}
      {phase === "dance" && (
        <button className="pass" onClick={() => setPhase("done")}>
          {game.skipAnimation}
        </button>
      )}
    </div>
  );
}
