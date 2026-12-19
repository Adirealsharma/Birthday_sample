import AudioProvider from "./components/AudioProvider";
import Music from "./components/Music";
import Cake from "./scenes/Cake";
import Cottage from "./scenes/Cottage";
import Envelope from "./scenes/Envelope";
import "./styles/story.css";
import { lazy, Suspense, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { Still } from "./hooks/useStill";
const Celebration = lazy(() => import("./scenes/Celebration"));
const ChocolateCatcher = lazy(() => import("./scenes/ChocolateCatcher"));
const Gifts = lazy(() => import("./scenes/Gifts"));
import Scene from "./components/Scene";
const Ending = lazy(() => import("./scenes/Ending"));
const query = matchMedia("(prefers-reduced-motion: reduce)");
function subscribe(fn: () => void) {
  query.addEventListener("change", fn);
  return () => query.removeEventListener("change", fn);
}
export default function App() {
  const [{ chapter, replaying }, commit] = useState({
    chapter: "cottage",
    replaying: false,
  });
  // Ignore stale callbacks from a chapter that is fading out.
  const setChapter = (next: string) =>
    commit((current) =>
      current.chapter === chapter
        ? {
            chapter: next,
            replaying: next === "cottage" && chapter === "finale",
          }
        : current,
    );
  const reduced = useSyncExternalStore(subscribe, () => query.matches);
  const [paused, set] = useState(false);
  return (
    <Still.Provider value={paused || reduced}>
      <AudioProvider chapter={chapter}>
        <main data-chapter={chapter} data-still={paused || reduced}>
          {(!reduced || chapter === "game") && (
            <button
              className="motion absolute z-20 grid place-items-center rounded-full"
              aria-label={paused ? "Resume animation" : "Pause animation"}
              onClick={() => set(!paused)}
            >
              {paused ? <Play size={17} /> : <Pause size={17} />}
            </button>
          )}
          <Music />
          <Scene id={chapter}>
            {chapter === "cottage" ? (
              <Cottage
                replaying={replaying}
                next={() => setChapter("envelope")}
              />
            ) : chapter === "envelope" ? (
              <Envelope next={() => setChapter("birthday")} />
            ) : chapter === "birthday" ? (
              <Suspense fallback={<span aria-busy="true" />}>
                <Celebration next={() => setChapter("game")} />
              </Suspense>
            ) : chapter === "game" ? (
              <Suspense fallback={<span aria-busy="true" />}>
                <ChocolateCatcher
                  paused={paused}
                  next={() => setChapter("gifts")}
                />
              </Suspense>
            ) : chapter === "gifts" ? (
              <Suspense fallback={<span aria-busy="true" />}>
                <Gifts next={() => setChapter("cake")} />
              </Suspense>
            ) : chapter === "cake" ? (
              <Cake next={() => setChapter("letter")} />
            ) : (
              <Suspense fallback={<span aria-busy="true" />}>
                <Ending finale={chapter === "finale"} go={setChapter} />
              </Suspense>
            )}
          </Scene>
        </main>
      </AudioProvider>
    </Still.Provider>
  );
}
