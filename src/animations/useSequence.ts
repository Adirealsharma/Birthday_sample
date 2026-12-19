import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { useStill } from "../hooks/useStill";
export function useSequence(finish: () => void) {
  const still = useStill();
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [playing, setPlaying] = useState(false);
  const skip = () => timeline.current?.progress(1);
  useEffect(() => {
    if (still) skip();
  }, [still]);
  useEffect(
    () => () => {
      timeline.current?.kill();
    },
    [],
  );
  function start(build: (tl: gsap.core.Timeline) => void) {
    if (timeline.current) return;
    setPlaying(true);
    const tl = gsap.timeline({
      onComplete: () => {
        setPlaying(false);
        finish();
      },
    });
    timeline.current = tl;
    build(tl);
    if (still) skip();
  }
  return { playing, start, skip };
}
