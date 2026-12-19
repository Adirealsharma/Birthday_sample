import { Heart, Star, Sparkle } from "lucide-react";
const shapes = {
  heart: Heart,
  star: Star,
  sparkle: Sparkle,
  petal: () => <i />,
};
export function FloatingParticles({
  kind,
  points,
}: {
  kind: keyof typeof shapes;
  points: number[][];
}) {
  const Shape = shapes[kind];
  return points.map(([x, y, size], index) => (
    <span
      key={index}
      className={"float " + kind}
      style={{
        left: x + "%",
        top: y + "%",
        fontSize: size,
        animationDelay: -index * 2 + "s",
      }}
    >
      <Shape size="1em" fill="currentColor" strokeWidth={1.2} />
    </span>
  ));
}
function Flower({
  x,
  y,
  r,
  color,
  tilt,
}: {
  x: number;
  y: number;
  r: number;
  color: string;
  tilt: number;
}) {
  return (
    <g transform={"translate(" + x + " " + y + ") rotate(" + tilt + ")"}>
      <path
        d="M0 0Q-15 78 23 345"
        stroke="#88956e"
        strokeWidth="4"
        fill="none"
      />
      <path
        d="M-4 95Q-57 85 -60 36Q-7 47 -4 95M-2 132Q47 118 50 66Q-3 81 -2 132"
        fill="#95a87f"
      />
      <g
        transform={"scale(" + r + ")"}
        stroke="#ae775d"
        strokeOpacity=".4"
        strokeWidth="1.5"
      >
        {Array.from({ length: 7 }, (_, i) => (
          <ellipse
            key={i}
            cy="-21"
            rx="12"
            ry="20"
            transform={"rotate(" + (i * 360) / 7 + ")"}
            fill={color}
          />
        ))}
        <circle r="14" fill="#ecae51" />
      </g>
    </g>
  );
}
export default function Garden() {
  return (
    <div className="absolute inset-0 -z-10 pointer-events-none" aria-hidden>
      <div className="hill" />
      <div className="hill near" />
      {[0, 1].map((i) => (
        <div
          key={i}
          className="absolute inset-0"
          style={{ transform: i ? "scaleX(-1)" : "" }}
        >
          <svg className="flags" viewBox="0 0 440 180">
            <path
              d="M-10 108Q220 143 430 -17"
              fill="none"
              stroke="#ad8464"
              strokeWidth="2"
            />
            {[
              "#e8a0a2",
              "#edbf79",
              "#a6b999",
              "#efafb3",
              "#ecc187",
              "#97a884",
            ].map((c, j) => (
              <g
                key={c}
                transform={
                  "translate(" +
                  (24 + j * 67) +
                  " " +
                  (111 + 7 * j - 4.55 * j * j) +
                  ") rotate(" +
                  (-j * 7 + 5) +
                  ")"
                }
              >
                <path d="M-24 0H24L1 59Z" fill={c} />
                <path
                  d="M-19 4H19L1 50Z"
                  stroke="#fff6e0"
                  strokeDasharray="3 3"
                  fill="none"
                />
              </g>
            ))}
          </svg>
          <svg className="flowers" viewBox="0 0 400 340">
            <Flower x={40} y={87} tilt={-11} r={1} color="#fff8e7" />
            <Flower
              x={144}
              y={i ? 101 : 67}
              tilt={19}
              r={0.77}
              color="#fff9ec"
            />
            <Flower x={85} y={178} tilt={-14} r={1.35} color="#ef9ea8" />
            <Flower x={244} y={204} tilt={25} r={0.63} color="#f4bd7d" />
            <Flower x={186} y={248} tilt={-16} r={0.91} color="#fffbea" />
            <Flower x={322} y={300} tilt={12} r={0.75} color="#f2adb1" />
          </svg>
        </div>
      ))}
      <FloatingParticles
        kind="heart"
        points={[
          [29, 45, 24],
          [68, 38, 29],
          [73, 66, 16],
          [21, 70, 14],
        ]}
      />
      <FloatingParticles
        kind="star"
        points={[
          [19, 32, 24],
          [77, 50, 31],
          [33, 64, 19],
          [84, 25, 16],
        ]}
      />
      <FloatingParticles
        kind="petal"
        points={[
          [11, 50, 17],
          [87, 61, 19],
          [31, 80, 13],
        ]}
      />
      <FloatingParticles
        kind="sparkle"
        points={[
          [24, 57, 17],
          [63, 57, 22],
          [36, 36, 19],
          [80, 73, 14],
          [15, 41, 12],
        ]}
      />
    </div>
  );
}
