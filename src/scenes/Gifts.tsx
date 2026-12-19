import { useAudio } from "../hooks/useAudio";
import Music from "../components/Music";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Flower2, Heart, Sparkle, CakeSlice } from "lucide-react";
import { birthdayConfig } from "../config/birthdayConfig";
import { Present, CardArt, type Gift } from "../assets/GiftArt";
import { useSequence } from "../animations/useSequence";
import { GoldenGift, Flecks } from "../components/Surprises";
import Teddy from "../components/Teddy";
import { useEasterEggs } from "../hooks/useEasterEggs";
import { Lights } from "../assets/PartyArt";
import "../styles/gifts.css";
const copy = birthdayConfig.gifts;

function GiftBox({
  index,
  opened,
  busy,
  begin,
  reveal,
}: {
  index: number;
  opened: boolean;
  busy: boolean;
  begin: () => void;
  reveal: () => void;
}) {
  const box = useRef<HTMLButtonElement>(null);
  const { start } = useSequence(reveal);
  const gift = copy.cards[index];
  const { playEffect } = useAudio();
  function unwrap() {
    if (busy) return;
    if (opened) {
      reveal();
      return;
    }
    playEffect("gift");
    begin();
    const part = (name: string) => box.current!.querySelector(name)!;
    start((t) =>
      t
        .to(part(".bow"), {
          rotation: -14,
          scale: 1.16,
          transformOrigin: "center",
          duration: 0.23,
        })
        .to(part(".bow"), {
          y: -40,
          rotation: 25,
          scale: 0.3,
          opacity: 0,
          duration: 0.38,
        })
        .to(
          part(".band"),
          { scaleY: 0, transformOrigin: "bottom", duration: 0.36 },
          0.32,
        )
        .to(
          part(".package"),
          {
            scaleY: 0.96,
            transformOrigin: "bottom",
            yoyo: true,
            repeat: 1,
            duration: 0.13,
          },
          0.51,
        )
        .to(
          part(".box-lid"),
          {
            y: -105,
            x: 36,
            rotation: 19,
            opacity: 0,
            duration: 0.47,
            ease: "power2.out",
          },
          0.72,
        )
        .fromTo(
          part(".keepsake"),
          { y: 64, opacity: 0 },
          { y: 0, opacity: 1, ease: "back.out(1.6)", duration: 0.52 },
          0.91,
        ),
    );
  }
  return (
    <button
      ref={box}
      className="gift-box"
      autoFocus={index === 0}
      aria-haspopup="dialog"
      title={
        opened ? copy.revisit + " " + gift.label : copy.open + " " + (index + 1)
      }
      aria-disabled={busy}
      onClick={unwrap}
      aria-label={
        opened ? copy.revisit + " " + gift.label : copy.open + " " + (index + 1)
      }
    >
      <Present gift={gift} number={index + 1} />
      <span aria-hidden="true" className={opened ? "" : "unrevealed"}>
        {opened ? gift.label : ""}
      </span>
    </button>
  );
}
function Card({ gift, close }: { gift: Gift; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current!.showModal();
  }, []);
  const Lead =
    gift.motif === "flower" ? Flower2 : gift.motif === "star" ? Sparkle : Heart;
  return (
    <dialog
      ref={ref}
      className={"gift-card " + gift.motif + "-card"}
      aria-labelledby="card-label"
      aria-describedby="card-copy"
      style={{ "--ink": gift.accent, "--trim": gift.paper } as CSSProperties}
      onClose={close}
    >
      <div className="shower" aria-hidden>
        {Array.from({ length: 14 }, (_, i) => {
          const Icon =
            i % 4 === 3 ? [Sparkle, Flower2, Heart][Math.floor(i / 4)] : Lead;
          return (
            <Icon
              key={i}
              size={15 + (i % 3) * 4}
              style={{
                left: ((i * 37) % 94) + 1 + "%",
                animationDelay: i * 0.075 + "s",
              }}
            />
          );
        })}
      </div>
      <CardArt gift={gift} />
      <h2 id="card-label">{gift.label}</h2>
      <p id="card-copy">{gift.message}</p>
      <button
        className="hello rounded-full"
        onClick={() => ref.current?.close()}
      >
        {copy.close}
      </button>
      <Music />
    </dialog>
  );
}
function Treasure({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current!.showModal();
  }, []);
  return (
    <dialog
      className="gift-card gold-card"
      ref={dialog}
      aria-label={birthdayConfig.easterEggs.gift.label}
      aria-describedby="treasure-copy"
      onClose={close}
    >
      <Teddy pose="celebrate" />
      <Flecks kind="gold" />
      <p id="treasure-copy">{birthdayConfig.easterEggs.gift.message}</p>
      <button
        className="hello rounded-full"
        onClick={() => dialog.current?.close()}
      >
        {copy.close}
      </button>
      <Music />
    </dialog>
  );
}
export default function Gifts({ next }: { next: () => void }) {
  const [opened, setOpened] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [selected, select] = useState<number | null>(null);
  const eggs = useEasterEggs(busy || selected !== null);
  const allOpened = opened.length === copy.cards.length;
  const [discovered, setDiscovered] = useState(false);
  return (
    <div className="gift-room">
      <Lights />
      <h1>{copy.title}</h1>
      <p aria-live="polite">
        {opened.length === copy.cards.length ? copy.finished : copy.prompt}
      </p>
      <div className="gift-row" data-busy={busy}>
        <div className="tabletop" aria-hidden />
        {copy.cards.map((gift, i) => (
          <GiftBox
            key={gift.motif}
            index={i}
            busy={busy}
            opened={opened.includes(i)}
            begin={() => setBusy(true)}
            reveal={() => {
              setBusy(false);
              setOpened((prev) => (prev.includes(i) ? prev : [...prev, i]));
              select(i);
            }}
          />
        ))}
      </div>
      <div className="gift-forward">
        {discovered && <GoldenGift eggs={eggs} />}
        {eggs.active === "gift" && <Treasure close={eggs.clear} />}

        {opened.length === copy.cards.length && (
          <button className="cake-link hello rounded-full" onClick={next}>
            <CakeSlice size={20} />
            {birthdayConfig.cake.next}
          </button>
        )}
      </div>
      {selected !== null && (
        <Card
          gift={copy.cards[selected]}
          close={() => {
            select(null);
            if (allOpened) setDiscovered(true);
          }}
        />
      )}
    </div>
  );
}
