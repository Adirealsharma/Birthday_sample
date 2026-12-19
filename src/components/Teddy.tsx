import { useId } from "react";
import { poses, type Pose } from "../animations/poses";
import { BearArt } from "../assets/BearArt";
export default function Teddy({
  pose = "idle",
  Art = BearArt,
}: {
  pose?: Pose;
  Art?: typeof BearArt;
}) {
  const id = useId();
  return (
    <svg
      className={"bear " + pose}
      viewBox="0 0 320 320"
      role="img"
      aria-label={"Teddy bear. " + poses[pose]}
    >
      <ellipse
        cx="160"
        cy="296"
        rx="119"
        ry="13"
        fill="#ae765e"
        opacity=".19"
      />
      <g className="body">
        <Art id={id} pose={pose} />
      </g>
    </svg>
  );
}
