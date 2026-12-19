import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, Heart, MoveHorizontal } from "lucide-react";
import { useStill } from "../hooks/useStill";
import { birthdayConfig } from "../config/birthdayConfig";
import "../styles/curtains.css";

const travel = 0.475;
type Drag = { id: number; start: number; width: number; initial: number };

function usePanel(direction: -1 | 1, opened: () => void) {
  const still = useStill();
  const value = useMotionValue(0);
  const drag = useRef<Drag | null>(null);
  const locked = useRef(false);
  const [open, setOpen] = useState(false);
  const scaleX = useTransform(value, [0, 1], [1, 1 - 2 * travel]);
  // Keep the cord on the moving hem without scaling the heart.
  const pull = useTransform(value, (p) => direction * travel * 100 * p + "vw");
  const sway = useTransform(
    value,
    [0, 0.45, 1],
    [0, still ? 0 : direction * 3, 0],
  );
  const gatherY = useTransform(value, [0, 0.65, 1], [1, still ? 1 : 0.9, 1]);
  const ripple = useTransform(
    value,
    [0, 0.55, 1],
    [0, still ? 0 : direction * 2, 0],
  );
  const opacity = useTransform(value, [0, 0.48, 0.76], [1, 0.87, 0]);
  const gathering = useTransform(value, [0, 1], [0, 0.94]);
  function settle(accept: boolean) {
    if (locked.current) return;
    drag.current = null;
    locked.current = accept;
    value.stop();
    function complete() {
      if (accept) {
        setOpen(true);
        opened();
      }
    }
    const target = accept ? 1 : 0;
    if (still || target === value.get()) {
      value.set(target);
      complete();
    } else {
      animate(value, target, {
        duration: accept ? 0.48 : 0.42,
        ease: [0.2, 0.76, 0.26, 1],
        onComplete: complete,
      });
    }
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || drag.current || locked.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    value.stop();
    drag.current = {
      id: e.pointerId,
      start: e.clientX,
      width: document.documentElement.clientWidth,
      initial: value.get(),
    };
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    const delta = (direction * (e.clientX - d.start)) / (d.width * travel);
    value.set(Math.min(1, Math.max(0, d.initial + delta)));
  }
  function up(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== e.pointerId) return;
    move(e);
    settle(value.get() > 0.65);
  }
  function cancel(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === e.pointerId) settle(false);
  }
  useEffect(() => {
    function abort() {
      if (drag.current) settle(false);
    }
    window.addEventListener("blur", abort);
    window.addEventListener("resize", abort);
    return () => {
      window.removeEventListener("blur", abort);
      window.removeEventListener("resize", abort);
      value.stop();
    };
  }, [value]);
  const left = direction === -1;
  const Arrow = left ? ArrowLeft : ArrowRight;
  const name = left ? "left" : "right";
  const panel = (
    <div
      className={"wing " + name + "-panel"}
      aria-hidden="true"
      data-open={open}
    >
      <motion.div
        className="drape"
        style={{ scaleX }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onLostPointerCapture={cancel}
        onPointerCancel={cancel}
      >
        <motion.div
          className="pleats"
          style={{ opacity: gathering, skewX: ripple }}
        />
        <motion.div className="swag" style={{ scaleY: gatherY }} />
        <div className="braid" />
      </motion.div>
      <motion.div className="cord" style={{ x: pull, rotate: sway, opacity }}>
        <div className="tassel">
          <Heart size={42} fill="#ffd28b" strokeWidth={1.5} />
          <Arrow size={28} strokeWidth={2.2} />
        </div>
      </motion.div>
    </div>
  );
  return { panel, value, open: () => settle(true) };
}

export default function Curtains({ onReveal }: { onReveal: () => void }) {
  const count = useRef(0);
  const [finished, setFinished] = useState(false);
  function opened() {
    if (++count.current !== 2) return;
    setFinished(true);
    onReveal();
  }
  const left = usePanel(-1, opened);
  const right = usePanel(1, opened);
  const shade = useTransform(
    () => 1 - (left.value.get() + right.value.get()) * 0.5,
  );
  const hint = useTransform(() =>
    Math.max(0, 1 - 3 * (left.value.get() + right.value.get())),
  );
  return (
    <>
      <motion.div aria-hidden className="shade" style={{ opacity: shade }} />
      {left.panel}
      {right.panel}
      {!finished && (
        <>
          <motion.p className="curtain-note" style={{ opacity: hint }}>
            {birthdayConfig.messages.curtains}
          </motion.p>
          <button
            className="open-curtains"
            onClick={() => {
              left.open();
              right.open();
            }}
          >
            <MoveHorizontal size={17} aria-hidden />
            Open the curtains
          </button>
        </>
      )}
    </>
  );
}
