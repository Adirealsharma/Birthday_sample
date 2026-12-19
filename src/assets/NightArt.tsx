export function Flowers() {
  return (
    <svg className="sprig" viewBox="0 0 134 90" aria-hidden>
      <path
        d="M5 87Q16 35 125 12"
        stroke="#859670"
        strokeWidth="2"
        fill="none"
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <g
          key={i}
          transform={
            "translate(" +
            (15 + i * 23) +
            " " +
            [65, 43, 31, 22, 15][i] +
            ") rotate(" +
            (i * 7 - 33) +
            ")"
          }
        >
          <path
            d="M0 0Q-5 -19 -16 -20Q-20 -6 0 0Q5 21 19 17Q16 3 0 0"
            fill="#9faa7b"
          />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              cy="-7"
              rx="4.5"
              ry="6.5"
              fill={i % 2 ? "#e8a1a5" : "#f7cbbd"}
              transform={"rotate(" + a + ")"}
            />
          ))}
          <circle r="3.7" fill="#d69349" />
        </g>
      ))}
    </svg>
  );
}
function Lantern({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={"translate(" + x + " " + y + ")"}
      stroke="#603e57"
      strokeWidth="3"
    >
      <path d="M0 -115V0" />
      <g className="tiny-lamp" style={{ animationDelay: -x / 27 + "s" }}>
        <rect x="-20" y="3" width="40" height="49" rx="15" fill="#ffbe6a" />
        <ellipse cy="27" rx="11" ry="21" fill="#fff0ae" stroke="none" />
        <path d="M-15 1H15M-15 53H15M0 53V67" strokeWidth="6" />
      </g>
    </g>
  );
}
export function NightArt() {
  return (
    <div className="evening" aria-hidden>
      {Array.from({ length: 86 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 61.72) % 100) + "%",
            top: ((i * i * 1.47 + i * 2.1) % 81) + "%",
            width: 1 + (i % 3),
            animationDelay: -i * 0.7 + "s",
          }}
        />
      ))}

      <svg className="meadow" viewBox="0 0 1200 300" preserveAspectRatio="none">
        <path
          d="M0 102Q220 -60 650 157Q1040 -77 1200 33V300H0"
          fill="#695584"
        />
        <path d="M0 54Q330 50 730 180Q1020 50 1200 77V300H0" fill="#493e68" />
        <path d="M0 146Q220 69 625 165T1200 117V300H0" fill="#302d51" />
      </svg>
      <svg className="wish-tree" viewBox="0 0 550 525">
        <path
          fill="#34243e"
          stroke="#291f36"
          strokeWidth="7"
          d="M0 487Q133 470 109 213L24 87Q97 156 125 172L144 57L182 157Q324 163 410 75Q343 193 192 207Q144 433 255 481Z"
        />
        <path
          fill="#62405d"
          d="M186 183Q140 400 202 455Q122 383 172 178L293 150Z"
        />
        <Lantern x={254} y={229} />
        <Lantern x={386} y={169} />
        <Lantern x={67} y={244} />
        {[
          [12, 127, 105],
          [166, 62, 104],
          [257, 88, 82],
          [345, 66, 73],
          [76, 31, 82],
          [209, 6, 66],
          [5, 25, 95],
        ].map(([x, y, r], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            fill={["#352d53", "#413564", "#493967", "#56436f"][i % 4]}
          />
        ))}
        {Array.from({ length: 32 }, (_, i) => (
          <ellipse
            key={i}
            cx={(i * 83) % 320}
            cy={(i * i * 13) % 118}
            rx="11"
            ry="5"
            fill="#ac82ac"
            opacity=".33"
            transform={
              "rotate(" +
              (i % 2 ? 26 : -26) +
              " " +
              ((i * 83) % 320) +
              " " +
              ((i * i * 13) % 118) +
              ")"
            }
          />
        ))}
      </svg>
    </div>
  );
}
export function Moon() {
  return (
    <svg aria-hidden viewBox="0 0 110 110">
      <path
        d="M70 6C-8 8 -8 112 75 101Q94 97 106 76C54 96 26 32 70 6Z"
        fill="#fff0c1"
      />
    </svg>
  );
}
