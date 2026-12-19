import { Star, Heart } from "lucide-react";

export function Lights() {
  return (
    <div className="garland" aria-hidden>
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none">
        <path
          d="M0 0Q250 160 500 0Q750 160 1000 0"
          fill="none"
          stroke="#8d6250"
          strokeWidth="2"
        />
      </svg>
      {Array.from({ length: 24 }, (_, i) => {
        const u = ((i % 12) + 0.5) / 12;
        return (
          <i
            key={i}
            style={{
              left: ((i + 0.5) * 100) / 24 + "%",
              top: 320 * u * (1 - u) + "%",
              animationDelay: -i * 0.67 + "s",
            }}
          />
        );
      })}
      {[9, 24, 76, 91].map((x, i) => (
        <span key={x} style={{ left: x + "%", animationDelay: -i * 1.7 + "s" }}>
          {i === 1 || i === 2 ? (
            <Heart fill="#e6928e" />
          ) : (
            <Star fill="#ffcf76" />
          )}
        </span>
      ))}
    </div>
  );
}

function Gift({
  x,
  y,
  color,
  ribbon,
  size,
}: {
  x: number;
  y: number;
  color: string;
  ribbon: string;
  size: number;
}) {
  return (
    <g
      transform={"translate(" + x + " " + y + ") scale(" + size + ")"}
      strokeLinejoin="round"
    >
      <path d="M6 9H134V112H6Z" fill={color} stroke="#995c47" strokeWidth="3" />
      {[24, 49, 74, 99].map((y) => (
        <path
          key={y}
          d={"M18 " + y + "h105"}
          stroke="#fff9df"
          strokeWidth="6"
          strokeDasharray="1 20"
          strokeLinecap="round"
        />
      ))}
      <path d="M6 24H134V33H6" fill="#81433038" />
      <rect
        width="140"
        height="25"
        rx="4"
        fill={color}
        stroke="#995c47"
        strokeWidth="3"
      />
      <path d="M59 1H81V111H59Z" fill={ribbon} />
      <path
        d="M70 0C-18 -23 46 -78 70 0C101 -85 158 -20 70 0"
        fill="none"
        stroke={ribbon}
        strokeWidth="12"
      />
      <path
        className="tail"
        d="M72 0Q96 12 104 57L95 52L88 63Q93 24 65 0"
        fill={ribbon}
      />
    </g>
  );
}
export function Decorations({ right = false }: { right?: boolean }) {
  const colors = right
    ? ["#a9cbb5", "#ffc778", "#ec999f"]
    : ["#f4aab4", "#f7cd87", "#b4cabc"];
  return (
    <div className={"decor " + (right ? "east" : "west")} aria-hidden>
      <svg viewBox="0 0 320 650">
        {colors.map((fill, i) => (
          <g
            key={i}
            transform={
              "translate(" + [86, 212, 147][i] + " " + [112, 184, 282][i] + ")"
            }
          >
            <g
              className="orb"
              style={{ animationDelay: -i * 1.8 - (right ? 1 : 0) + "s" }}
            >
              <path
                fill="none"
                stroke="#ae745a"
                strokeWidth="2"
                d={
                  i === 2
                    ? "M0 89Q-35 155 0 205"
                    : "M0 89q-48 57 0 99Q40 234 0 " + [360, 342][i]
                }
              />
              <path d="M0 80L-10 98H10Z" fill={fill} />
              <path
                d="M0 89C-66 60 -99 -71 -14 -87C93 -104 74 53 0 89"
                fill={fill}
                stroke="#99685590"
                strokeWidth="3"
              />
              <path
                d="M-42 -25Q-39 -54 -16 -61"
                fill="none"
                stroke="#fff9df"
                opacity=".8"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M-52 16Q29 96 60 -21Q59 48 0 89Q-36 67 -52 16"
                fill="#9c45381c"
              />
            </g>
          </g>
        ))}
        <ellipse cx="156" cy="604" rx="151" ry="22" fill="#854a3630" />
        <Gift x={19} y={431} size={1.4} color={colors[2]} ribbon="#fff0c8" />
        <Gift x={154} y={498} size={1} color={colors[0]} ribbon="#b85d62" />
        <Gift x={60} y={548} size={0.65} color="#f6c87c" ribbon="#fff6dc" />
      </svg>
    </div>
  );
}
