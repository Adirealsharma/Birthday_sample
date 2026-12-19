import type { Pose } from "../animations/poses";
export function BearArt({ pose, id }: { pose: Pose; id: string }) {
  const closed = ["sleep", "celebrate", "shy", "hug"].includes(pose);
  const sides = [-1, 1];
  const fur = "url(#" + id + ")";
  return (
    <g
      stroke="#805039"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill={fur}
    >
      <defs>
        <radialGradient id={id} cx=".42" cy=".3" r=".73">
          <stop stopColor="#ffdea9" />
          <stop offset=".78" stopColor="#e7a66d" />
          <stop offset="1" stopColor="#c58154" />
        </radialGradient>
      </defs>
      <ellipse cx="160" cy="222" rx="84" ry="76" />
      <ellipse cx="160" cy="239" rx="55" ry="52" fill="#ffe2bd" stroke="none" />
      {pose === "hold" && (
        <g transform="rotate(-7 160 231)" stroke="#a56957" strokeWidth="2.3">
          <rect x="88" y="182" width="144" height="95" rx="7" fill="#fff1da" />
          <path d="M91 273L160 220L229 273" fill="#ffe4cb" />
          <path d="M90 185Q155 249 164 239L230 185Z" fill="#fffbeb" />
          <path
            d="M160 245C119 220 151 207 160 220C172 204 200 221 160 245"
            fill="#ec8892"
            stroke="#aa5260"
          />
        </g>
      )}
      {sides.map((s) => (
        <g key={s} transform={"translate(160 0) scale(" + s + " 1)"}>
          <g
            className="bear-arm"
            visibility={pose === "shy" ? "hidden" : undefined}
            transform={
              pose === "celebrate" || (pose === "wave" && s === 1)
                ? "rotate(-108 76 194)"
                : pose === "hold"
                  ? "rotate(32 76 194)"
                  : ""
            }
          >
            <ellipse
              className={s === 1 ? "paw" : ""}
              cx="82"
              cy="216"
              rx="28"
              ry="45"
            />
          </g>
          <g transform="rotate(23 74 268)">
            <ellipse cx="74" cy="268" rx="39" ry="44" />
            <ellipse
              cx="74"
              cy="275"
              rx="24"
              ry="26"
              fill="#ffdbb6"
              stroke="#b77b53"
              strokeDasharray="3 5"
              strokeWidth="2"
            />
            <path
              fill="#db8c81"
              stroke="none"
              d="M74 288C42 267 70 259 74 270C81 258 102 269 74 288"
            />
          </g>
        </g>
      ))}
      <g className="head">
        {sides.map((s) => (
          <g key={s}>
            <circle cx={160 + s * 82} cy="60" r="38" />
            <circle
              cx={160 + s * 82}
              cy="60"
              r="23"
              fill="#d68b70"
              stroke="#ae6a47"
            />
          </g>
        ))}
        <path d="M145 26Q128 11 156 20Q163 4 173 24C242 27 276 80 267 132C258 181 213 193 160 193S62 180 53 132C45 82 81 32 145 26Z" />
        <path
          d="M161 32Q151 49 162 79"
          strokeDasharray="3 6"
          strokeWidth="2"
          stroke="#bd7d52"
          fill="none"
        />
        <ellipse
          cx="160"
          cy="141"
          rx="47"
          ry="36"
          fill="#ffe7c6"
          stroke="none"
        />
        {sides.map((s) => (
          <g key={s} transform={"translate(" + (160 + 47 * s) + " 110)"}>
            <ellipse
              cx={s * (pose === "shy" ? 40 : 20)}
              cy="23"
              rx="18"
              ry="10"
              className="blushing"
              fill="#eb8c7c"
              opacity=".81"
              stroke="none"
            />
            {closed ? (
              <path
                d={pose === "sleep" ? "M-10 0Q0 11 10 0" : "M-10 2Q0 -11 10 2"}
                fill="none"
                stroke="var(--cocoa)"
                strokeWidth="5"
              />
            ) : (
              <g className={s === 1 ? "eye right-eye" : "eye"} stroke="none">
                <ellipse rx="9" ry="11" fill="#452d26" />
                <circle cx="-3" cy="-4" r="3" fill="white" />
              </g>
            )}
            <path d="M-8 -21q5 -5 11 -3" fill="none" />
          </g>
        ))}
        <path
          d="M147 127C147 118 173 118 173 127Q160 146 147 127"
          fill="#57372b"
          stroke="#57372b"
        />
        {pose === "surprise" ? (
          <ellipse cx="160" cy="153" rx="7" ry="9" fill="#644036" />
        ) : (
          <path
            d="M160 136V145Q150 159 141 146M160 145Q170 159 179 146"
            fill="none"
            stroke="#57372b"
          />
        )}
        <g
          transform="translate(89 46) rotate(-22)"
          fill="#f4aab1"
          stroke="#98565b"
          strokeWidth="2.5"
        >
          <path d="M0 0Q-36 -34 -32 -3T0 0Q36 33 32 0T0 0" />
          <circle r="9" />
        </g>
      </g>
      {pose === "shy" &&
        sides.map((s) => (
          <g key={s} transform={"translate(160 0) scale(" + s + " 1)"}>
            <g className="shy-paw">
              <path d="M62 221C103 255 124 173 73 105C51 73 8 95 19 136Z" />
              <ellipse cx="49" cy="124" rx="33" ry="37" />
              <path d="M32 111q3 -9 12 -10" stroke="#ffe0ae" fill="none" />
            </g>
          </g>
        ))}
      {pose === "sleep" && (
        <text x="251" y="37" fontSize="26" stroke="none" fill="var(--cocoa)">
          Z z
        </text>
      )}
      {pose === "surprise" && (
        <text x="276" y="68" fontSize="46" stroke="none" fill="#b15a51">
          !
        </text>
      )}
    </g>
  );
}
