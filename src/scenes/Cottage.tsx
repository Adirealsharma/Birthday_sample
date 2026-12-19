import { useAudio } from "../hooks/useAudio";
import { useRef } from "react";
import { useSequence } from "../animations/useSequence";
import { Blossom, Pettable } from "../components/Surprises";
import { useEasterEggs } from "../hooks/useEasterEggs";
import { Landscape, House, Door } from "../assets/CottageArt";
import { birthdayConfig as config } from "../config/birthdayConfig";
export default function Cottage({
  next,
  replaying,
}: {
  next: () => void;
  replaying: boolean;
}) {
  const { playEffect } = useAudio();
  const { start, playing, skip } = useSequence(next);
  const eggs = useEasterEggs(playing);
  const home = useRef<HTMLDivElement>(null);
  function enter() {
    if (playing) return;
    playEffect("knock");
    const root = home.current!;
    start((t) =>
      t
        .to(root.querySelector(".wood"), {
          x: 3,
          duration: 0.09,
          yoyo: true,
          repeat: 5,
          repeatDelay: 0.03,
        })
        .to(root.querySelector(".bubble"), { opacity: 0, duration: 0.3 }, 0.55)
        .to(
          root.querySelector(".wood"),
          { rotationY: -92, duration: 1.4, ease: "power2.inOut" },
          0.76,
        )
        .to(
          root,
          { scale: 1.65, opacity: 0, duration: 1.05, ease: "power2.in" },
          1.44,
        ),
    );
  }
  return (
    <>
      <div className="world" ref={home}>
        <Landscape />
        <div className="house">
          <House />
          <div className={replaying ? "peek replaying" : "peek"}>
            <Pettable eggs={eggs} pose="wave" disabled={playing} />
          </div>
          <Blossom eggs={eggs} disabled={playing} />
          <div className="bubble" aria-live="polite">
            {eggs.message ??
              (replaying
                ? config.easterEggs.replay.message
                : config.messages.psst)}
          </div>
          <button
            className="door"
            onClick={enter}
            aria-label="Knock on the door"
            disabled={playing}
          >
            <Door />
          </button>
        </div>
      </div>
      {playing && (
        <button className="skip" autoFocus onClick={skip}>
          Skip
        </button>
      )}
    </>
  );
}
