import { useEffect, useRef } from "react";
import { types, type Kind } from "../assets/ChocolateArt";
import { birthdayConfig } from "../config/birthdayConfig";
const settings = birthdayConfig.chocolate;
type Drop = {
  node: HTMLElement;
  x: number;
  y: number;
  speed: number;
  kind: Kind;
};
const clamp = (x: number, pad: number) => Math.max(pad, Math.min(1 - pad, x));

export function useCatcher(
  active: boolean,
  paused: boolean,
  reduced: boolean,
  collect: (kind: Kind, points: number) => void,
) {
  const board = useRef<HTMLDivElement>(null);
  const frozen = useRef(paused);
  const gentle = useRef(reduced);
  const onCatch = useRef(collect);
  useEffect(() => {
    frozen.current = paused;
    gentle.current = reduced;
    onCatch.current = collect;
  }, [paused, reduced, collect]);
  useEffect(() => {
    if (!active) return;
    const area = board.current!;
    const player = area.querySelector<HTMLElement>(".runner")!;
    const pool = Array.from(area.querySelectorAll<HTMLElement>(".drop"));
    let width = 0,
      height = 0,
      size = 0,
      radius = 0,
      line = 0;
    const resize = () => {
      width = area.clientWidth;
      height = area.clientHeight;
      size = player.offsetWidth;
      player.style.transform = "translate3d(" + (x - 0.5) * width + "px,0,0)";
      radius = parseFloat(getComputedStyle(pool[0]).width) / 2;
      line = height - size * 0.34;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(area);
    observer.observe(player);
    let x = 0.5,
      target = 0.5,
      time = 0,
      next = 0,
      score = 0,
      frame = 0;
    resize();
    const keys = new Set<string>();
    const point = (e: PointerEvent) => {
      if (frozen.current) return;
      if (e.type === "pointerdown") area.setPointerCapture(e.pointerId);
      if (e.pointerType === "mouse" || area.hasPointerCapture(e.pointerId))
        target = (e.clientX - area.getBoundingClientRect().left) / width;
    };
    function arrow(e: KeyboardEvent) {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      if (e.type === "keyup") keys.delete(e.key);
      else if (!frozen.current) {
        if (!e.repeat)
          target = x + ((e.key === "ArrowLeft" ? -1 : 1) * size * 0.22) / width;
        keys.add(e.key);
      }
    }
    const clear = () => keys.clear();
    area.addEventListener("pointermove", point);
    area.addEventListener("pointerdown", point);
    window.addEventListener("keydown", arrow);
    window.addEventListener("keyup", arrow);
    window.addEventListener("blur", clear);
    const drops = new Map<HTMLElement, Drop>();
    function spawn() {
      const node = pool.find((n) => !drops.has(n));
      if (!node) return;
      const kind =
        Math.random() < settings.bonusChance
          ? "gold"
          : types[Math.floor(Math.random() * (types.length - 1))];
      node.dataset.kind = kind;
      node.querySelector("use")!.setAttribute("href", "#sweet-" + kind);
      node.hidden = false;
      const speed =
        (1 +
          Math.random() *
            settings.speedVariation *
            Math.min(1, score / settings.goal)) /
        settings.fallSeconds;
      const pad = (size * 0.42) / width;
      drops.set(node, {
        node,
        kind,
        x: pad + Math.random() * (1 - 2 * pad),
        speed,
        y: 0,
      });
    }
    function tick(now: number) {
      const dt = time ? Math.min(0.05, (now - time) / 1000) : 0;
      time = now;
      if (!frozen.current && width && line > 0) {
        const dir =
          Number(keys.has("ArrowRight")) - Number(keys.has("ArrowLeft"));
        if (dir) target += dir * dt * settings.keyboardSpeed;
        target = clamp(target, (size * 0.42) / width);
        const prev = x;
        x += (target - x) * (1 - Math.exp(-dt * settings.response));
        if (Math.abs(target - x) * width < 0.1) x = target;
        if (x !== prev)
          player.style.transform =
            "translate3d(" + (x - 0.5) * width + "px,0,0)";
        player.classList.toggle("walking", Math.abs(x - prev) * width > 0.15);
        next -= dt;
        if (next <= 0) {
          spawn();
          next = settings.spawnSeconds;
        }
        for (const drop of drops.values()) {
          drop.y +=
            dt * drop.speed * (gentle.current ? settings.reducedSpeed : 1);
          const y = drop.y * (line + radius) - radius;
          drop.node.style.transform =
            "translate3d(" +
            (drop.x * width - radius) +
            "px," +
            (y - radius) +
            "px,0)";
          const hit =
            Math.abs(drop.x - x) * width <=
              size * settings.catchWidth + radius &&
            y + radius >= line &&
            y - radius <= line + size * 0.13;
          if (hit || y > height + radius) {
            drops.delete(drop.node);
            drop.node.hidden = true;
            if (hit) {
              const points =
                drop.kind === "gold"
                  ? settings.bonusPoints
                  : settings.normalPoints;
              score += points;
              onCatch.current(drop.kind, points);
              if (score >= settings.goal) return;
            }
          }
        }
      } else clear();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      area.removeEventListener("pointermove", point);
      area.removeEventListener("pointerdown", point);
      window.removeEventListener("keydown", arrow);
      window.removeEventListener("keyup", arrow);
      window.removeEventListener("blur", clear);
      player.classList.remove("walking");
      player.style.transform = "";
    };
  }, [active]);
  return board;
}
