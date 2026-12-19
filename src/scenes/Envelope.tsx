import { useAudio } from "../hooks/useAudio";
import { useRef, useState } from "react";
import { ArrowRight, Heart } from "lucide-react";
import { birthdayConfig as config } from "../config/birthdayConfig";
import { useSequence } from "../animations/useSequence";
import { FloatingParticles } from "../components/Garden";
export default function Envelope({ next }: { next: () => void }) {
  const [open, setOpen] = useState(false);
  const { start, skip, playing } = useSequence(() => setOpen(true));
  const desk = useRef<HTMLDivElement>(null);
  const { playEffect } = useAudio();
  function unseal() {
    playEffect("paper");
    const part = (selector: string) => desk.current!.querySelector(selector)!;
    start((t) =>
      t
        .to(part(".wax"), {
          yPercent: -65,
          scale: 1.35,
          rotation: 13,
          opacity: 0,
          duration: 0.55,
        })
        .to(part(".delivery"), { opacity: 0, duration: 0.35 }, 0)
        .to(part(".mail"), { yPercent: 34, duration: 0.8 }, 0.2)
        .to(
          part(".flap"),
          { rotationX: 180, duration: 0.77, ease: "power2.inOut" },
          0.53,
        )
        .set(part(".flap"), { zIndex: 0 })
        .to(part(".note"), {
          yPercent: -100,
          duration: 0.87,
          ease: "power2.inOut",
        })
        .set(part(".note"), { zIndex: 5 })
        .to(part(".note"), {
          yPercent: -68,
          scaleY: 1.38,
          duration: 0.7,
          ease: "power2.inOut",
        })
        .to(part(".fold"), { rotationX: 180, duration: 0.7 }, "<")
        .to(part(".words"), { opacity: 1, duration: 0.6 }),
    );
  }
  return (
    <div ref={desk} className="desk">
      <div aria-hidden>
        <FloatingParticles
          kind="sparkle"
          points={[
            [16, 41, 26],
            [78, 31, 24],
            [70, 77, 22],
            [21, 70, 16],
          ]}
        />
        <FloatingParticles
          kind="petal"
          points={[
            [14, 60, 23],
            [80, 65, 29],
            [28, 25, 18],
          ]}
        />
      </div>
      <h1 className="delivery" aria-hidden={open}>
        {config.messages.delivery.replace("{name}", config.recipientName)}
      </h1>
      <div className="mail">
        <div className="note">
          <div className="fold" />
          <div className="words" id="note-text" aria-hidden={!open}>
            <Heart size="1em" fill="currentColor" />
            {config.messages.note}
          </div>
        </div>
        <svg className="pocket" viewBox="0 0 500 310" aria-hidden>
          <path fill="#f7cbd0" d="M0 0L250 179L500 0V310H0Z" />
          <path
            fill="#ffdbd9"
            stroke="#db9c98"
            strokeWidth="2"
            d="M0 310L224 133Q250 113 276 133L500 310"
          />
          <path
            fill="none"
            stroke="#c48981"
            strokeWidth="2"
            strokeDasharray="5 6"
            d="M12 20V298H488V20"
          />
        </svg>
        <svg className="flap" viewBox="0 0 500 200" aria-hidden>
          <path
            fill="#ffe6df"
            stroke="#dfaaa4"
            strokeWidth="2"
            d="M0 0H500L268 187Q250 201 232 187Z"
          />
          <path
            fill="none"
            stroke="#d79892"
            strokeWidth="2"
            strokeDasharray="5 6"
            d="M24 5L250 183L476 5"
          />
        </svg>
        <button
          className="wax"
          aria-label="Open the letter"
          autoFocus
          onClick={unseal}
          disabled={playing || open}
        >
          <svg viewBox="0 0 100 100" aria-hidden>
            <defs>
              <linearGradient id="wax" x2=".4" y2="1">
                <stop stopColor="#fa9192" />
                <stop offset="1" stopColor="#ad364c" />
              </linearGradient>
            </defs>
            <path
              fill="url(#wax)"
              stroke="#a33848"
              strokeWidth="3"
              d="M50 91C-41 32 26 -9 50 22C80 -11 137 39 50 91Z"
            />
            <path
              fill="none"
              stroke="#ffb4a7"
              strokeWidth="2"
              d="M50 81C-21 33 29 2 50 32C76 1 118 36 50 81Z"
            />
            <path
              fill="#ffceb1"
              d="M50 67C19 46 42 35 50 46C60 35 80 47 50 67"
            />
          </svg>
        </button>
      </div>
      <div className="actions">
        {playing && (
          <button className="skip" autoFocus onClick={skip}>
            Skip
          </button>
        )}
        {open && (
          <button
            autoFocus
            className="hello flex items-center justify-center gap-3 rounded-full"
            aria-describedby="note-text"
            onClick={next}
          >
            See my surprise <ArrowRight size={19} />
          </button>
        )}
      </div>
    </div>
  );
}
