import { useId } from "react";
import { birthdayConfig } from "../config/birthdayConfig";
export type Gift = (typeof birthdayConfig.gifts.cards)[number];
function Mark({ kind }: { kind: string }) {
  if (kind === "flower")
    return (
      <g>
        {Array.from({ length: 7 }, (_, i) => (
          <ellipse
            key={i}
            ry="6"
            rx="3.6"
            cy="-6"
            transform={"rotate(" + (i * 360) / 7 + ")"}
          />
        ))}
        <circle r="4" fill="#e8a33b" />
      </g>
    );
  return (
    <path
      d={
        kind === "star"
          ? "M0 -13L3 -4L13 0L3 4L0 13L-3 4L-13 0L-3 -4Z"
          : "M0 10C-25 -5 -6 -16 0 -6C7 -16 24 -5 0 10Z"
      }
    />
  );
}
export function Present({ gift, number }: { gift: Gift; number: number }) {
  const id = useId();
  const { paper, ribbon, motif, height, accent } = gift;
  const y = 248 - height;
  return (
    <svg
      viewBox="0 0 250 280"
      aria-hidden
      className="parcel"
      stroke="#854e3d"
      strokeWidth="3.4"
      strokeLinejoin="round"
    >
      <defs>
        <pattern id={id} width="47" height="44" patternUnits="userSpaceOnUse">
          <rect width="47" height="44" stroke="none" fill={paper} />
          <g
            transform="translate(15 15) scale(.78)"
            fill="#fff5df"
            stroke="none"
          >
            <Mark kind={motif} />
          </g>
          <circle cx="38" cy="35" r="3" fill="#fff7e0" stroke="none" />
        </pattern>
      </defs>
      <ellipse
        cx="125"
        cy="251"
        rx="112"
        ry="16"
        fill="#85452942"
        stroke="none"
      />
      <g className="package">
        <rect x="28" y={y} width="194" height={height} rx="11" fill="#9e6043" />
        <g className="keepsake">
          <rect
            x="49"
            y={y - 47}
            width="152"
            height="90"
            rx="8"
            fill="#fff8e6"
          />
          <rect
            x="56"
            y={y - 40}
            width="138"
            height="76"
            rx="5"
            stroke={paper}
            strokeWidth="2"
            strokeDasharray="5 3"
            fill="none"
          />
          <g
            transform={"translate(125 " + (y - 15) + ") scale(1.65)"}
            stroke="none"
            fill={accent}
          >
            <Mark kind={motif} />
          </g>
        </g>
        <rect
          x="28"
          y={y + 14}
          width="194"
          height={height - 14}
          rx="10"
          fill={"url(#" + id + ")"}
        />
        <path
          d={"M30 " + (y + 15) + "h190v20H30Z"}
          fill="#81422835"
          stroke="none"
        />
        <g className="band">
          <rect x="106" y={y} width="38" height={height} fill={ribbon} />
        </g>
        <g className="box-lid">
          <rect x="18" y={y - 11} width="214" height="44" rx="9" fill={paper} />
          <path
            d={"M24 " + y + "h202"}
            stroke="#fff9df"
            strokeDasharray="6 5"
            strokeWidth="2"
          />
          <g className="bow" fill={ribbon}>
            <rect x="104" y={y - 11} width="42" height="44" />
            <g transform={"translate(125 " + (y - 16) + ")"}>
              <path d="M0 0Q-31 6 -62 59L-44 55L-39 72Q-21 24 0 0M0 0Q49 4 57 53L44 47L35 62Q34 28 0 0" />
              <path d="M0 0C-104 29 -81 -97 0 0C72 -96 112 30 0 0Z" />
              <path
                d="M-11 0Q-34 -19 -49 -15M11 0Q34 -19 49 -15"
                fill="none"
                strokeOpacity=".5"
              />
              <rect x="-15" y="-14" width="30" height="26" rx="9" />
            </g>
          </g>
        </g>
        <g transform="translate(125 204)">
          <circle r="28" fill="#fff8e8" stroke={accent} strokeWidth="2" />
          <circle
            r="23"
            fill="none"
            stroke={accent}
            strokeDasharray="3 4"
            strokeWidth="1.5"
          />
          <text
            textAnchor="middle"
            y="11"
            fontSize="32"
            fontFamily="Fraunces"
            fill={accent}
            stroke="none"
          >
            {number}
          </text>
        </g>
      </g>
    </svg>
  );
}
export function CardArt({ gift }: { gift: Gift }) {
  return (
    <svg
      viewBox="0 0 200 112"
      className="card-picture"
      aria-hidden
      stroke="#895141"
      strokeWidth="2.5"
      strokeLinejoin="round"
    >
      {gift.motif === "flower" ? (
        <>
          {[
            [-32, 12],
            [34, 12],
            [0, 0],
          ].map(([x, y], i) => (
            <g key={x}>
              <path
                d={"M100 103L" + (100 + x) + " " + (28 + y)}
                stroke="#769361"
                strokeWidth="5"
              />
              <g
                transform={
                  "translate(" + (100 + x) + " " + (28 + y) + ") scale(2)"
                }
                fill={i === 2 ? "#fff1bc" : gift.paper}
                strokeWidth=".9"
              >
                <Mark kind="flower" />
              </g>
            </g>
          ))}
          <path
            d="M100 81C43 44 59 112 100 81C151 45 144 110 100 81Z"
            fill="#ef9394"
          />
        </>
      ) : gift.motif === "star" ? (
        <>
          <path
            d="M109 7C22 6 58 147 142 79C90 92 74 37 109 7Z"
            fill="#ffdb81"
          />
          <g
            transform="translate(126 42) scale(1.8)"
            fill="#ffc961"
            strokeWidth="1.3"
          >
            <Mark kind="star" />
          </g>
          <path d="M73 50q7 9 14 0" fill="none" />
        </>
      ) : (
        <g transform="rotate(-8 100 58)">
          <path d="M44 46L100 7L156 46V99H44Z" fill={gift.paper} />
          <rect x="57" y="19" width="86" height="63" rx="4" fill="#fffaf0" />
          <g
            transform="translate(100 44) scale(1.65)"
            fill={gift.ribbon}
            strokeWidth="1.2"
          >
            <Mark kind="heart" />
          </g>
          <path d="M44 46L100 80L156 46V99H44Z" fill="#ffd4ce" />
          <path d="M44 99L100 65L156 99Z" fill="#ffead8" />
        </g>
      )}
      <g fill="#e9a550" stroke="none">
        <g transform="translate(23 40)">
          <Mark kind="star" />
        </g>
        <g transform="translate(178 69)">
          <Mark kind="star" />
        </g>
      </g>
    </svg>
  );
}
