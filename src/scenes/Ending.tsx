import { useState, useEffect, useRef } from "react";
import { Star, RotateCcw, Mail, Stars } from "lucide-react";
import "@fontsource/caveat/latin-500.css";
import { birthdayConfig as config } from "../config/birthdayConfig";
import { NightArt, Flowers, Moon } from "../assets/NightArt";
import Teddy from "../components/Teddy";
import { CuriousTeddy, Flecks } from "../components/Surprises";
import { useEasterEggs } from "../hooks/useEasterEggs";

import "../styles/ending.css";

const copy = config.ending;
const personalize = (text: string) =>
  text.replaceAll("{name}", () => config.recipientName);
const points = [
  [7, 58],
  [27, 18],
  [49, 69],
  [69, 37],
  [93, 54],
];
function Letter({ next }: { next: () => void }) {
  return (
    <div className="stationery">
      <article className="personal-letter">
        <Flowers />
        <Flowers />
        <div className="post-bear">
          <CuriousTeddy pose="hold" />
        </div>
        <h1>{personalize(config.cake.salutation)}</h1>
        {config.letter.map((paragraph, i) => (
          <p key={i}>{personalize(paragraph)}</p>
        ))}
        <footer>{config.senderName}</footer>
      </article>
      <button className="hello rounded-full" onClick={next}>
        <Stars size={20} />
        {copy.next}
      </button>
    </div>
  );
}

function Finale({
  letter,
  replay,
}: {
  letter: () => void;
  replay: () => void;
}) {
  const eggs = useEasterEggs();
  const lit = eggs.active === "moon",
    hug = eggs.active === "hug";
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <div className="night">
      <NightArt />
      <button
        className={"crescent" + (lit ? " moonlit" : "")}
        {...eggs.trigger("moon")}
      >
        <Moon />
      </button>
      {lit && (
        <div className="meteors" aria-hidden>
          <i />
          <i />
          <i />
        </div>
      )}

      <header>
        <h1>{copy.greeting}</h1>
        <p>
          {config.recipientName === "you"
            ? config.messages.birthday + " to you."
            : personalize(copy.birthday)}
        </p>
      </header>
      <div className="constellation" role="group" aria-label={copy.hint}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <polyline
            points={points.map((p) => p.join(",")).join(" ")}
            stroke="#ffeac2"
            strokeDasharray="4 6"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {points.map(([x, y], i) => (
          <button
            key={i}
            aria-label={"Star " + (i + 1)}
            aria-pressed={selected === i}
            aria-controls="star-note"
            onClick={() => {
              eggs.clear();
              setSelected(i);
            }}
            style={{ left: x + "%", top: y + "%" }}
          >
            <Star fill="currentColor" strokeWidth={1.2} />
          </button>
        ))}
      </div>
      <div role="status" id="star-note">
        <span key={lit ? "moon" : selected}>
          {lit
            ? eggs.message
            : selected === null
              ? copy.hint
              : personalize(copy.stars[selected])}
        </span>
      </div>
      <div className="goodnight">
        <button {...eggs.trigger("hug")} className={hug ? "hugging" : ""}>
          <Teddy pose={hug ? "hug" : "wave"} />
          {hug && <Flecks />}
        </button>
        <p aria-live="polite">{hug ? eggs.message : copy.farewell}</p>
      </div>
      <nav>
        <button onClick={letter}>
          <Mail size={17} />
          {copy.letter}
        </button>
        <button onClick={replay}>
          <RotateCcw size={17} />
          {copy.replay}
        </button>
      </nav>
    </div>
  );
}

export default function Ending({
  finale,
  go,
}: {
  finale: boolean;
  go: (chapter: string) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    const heading = root.current!.querySelector("h1")!;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, []);
  return (
    <div ref={root} className="closing">
      {finale ? (
        <Finale letter={() => go("letter")} replay={() => go("cottage")} />
      ) : (
        <Letter next={() => go("finale")} />
      )}
    </div>
  );
}
