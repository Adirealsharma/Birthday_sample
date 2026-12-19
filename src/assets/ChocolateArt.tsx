import Teddy from "../components/Teddy";
export const types = ["bar", "truffle", "heart", "wrapped", "gold"] as const;
export type Kind = (typeof types)[number];

export function Chocolate({ kind }: { kind: Kind }) {
  const gold = kind === "gold";
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      fill="#844633"
      stroke="#572e29"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {kind === "bar" ? (
        <g transform="rotate(24 32 32)">
          <rect x="13" y="4" width="38" height="56" rx="5" />
          {[17, 34].map((x) =>
            [8, 24, 40].map((y) => (
              <g key={x + "-" + y}>
                <rect
                  x={x}
                  y={y}
                  width="13"
                  height="13"
                  rx="2"
                  fill="#a76746"
                  strokeWidth="2"
                />
                <path
                  d={"M" + (x + 3) + " " + (y + 8) + "v-5h6"}
                  fill="none"
                  stroke="#e1a37d"
                  strokeWidth="2"
                />
              </g>
            )),
          )}
          <path d="M11 36L53 29V60H11Z" fill="#f3a9b5" />
          <path d="M13 41L51 35" stroke="#fff4cc" />
          <circle cx="32" cy="48" r="6" fill="#ffdf8a" strokeWidth="2" />
        </g>
      ) : kind === "truffle" ? (
        <>
          <circle cx="32" cy="30" r="23" />
          <path
            d="M14 23Q39 9 48 20M12 32Q40 16 52 28M18 38Q40 26 51 35"
            stroke="#ffd4a5"
            fill="none"
          />
          <path
            d="M6 36L16 40L23 36L32 41L42 36L50 40L58 36L51 55Q32 62 13 55Z"
            fill="#ed9b9c"
          />
          <path d="M21 44L23 53M32 46V55M44 44L42 53" stroke="#b65962" />
        </>
      ) : kind === "wrapped" ? (
        <g transform="rotate(-19 32 32)">
          <path d="M19 27L3 17V47L19 38M45 27L61 17V47L45 38" fill="#b3d5bb" />
          <circle cx="32" cy="32" r="18" />
          <path
            d="M21 19Q34 30 34 48M31 16Q43 26 44 42"
            stroke="#ffe2a9"
            strokeWidth="5"
            fill="none"
          />
        </g>
      ) : (
        <>
          <path
            d="M32 57C-26 17 21 -5 32 18C48 -7 87 21 32 57Z"
            fill={gold ? "#ffbf28" : "#904932"}
            stroke={gold ? "#9b5418" : "#572e29"}
          />
          <path
            d="M11 26Q12 14 21 17"
            fill="none"
            stroke={gold ? "#fffbd1" : "#ffc4a1"}
            strokeWidth="4"
          />
          <path
            d="M32 49Q47 38 53 27"
            fill="none"
            stroke={gold ? "#dd8616" : "#632e27"}
          />
          {gold && (
            <path
              d="M32 20L36 29L45 32L36 35L32 44L28 35L19 32L28 29Z"
              fill="#fffad2"
              stroke="none"
            />
          )}
        </>
      )}
    </svg>
  );
}
export function Catcher({ items, joy }: { items: Kind[]; joy: boolean }) {
  return (
    <div className="catcher-art">
      <Teddy pose={joy ? "celebrate" : "idle"} />
      <div className="wicker">
        <div className="handle" />
        {items.map((kind, i) => (
          <div
            className="treat"
            key={i}
            style={{
              left: 5 + (i % 4) * 20 + (i >= 8 ? 19 : 0) + "%",
              bottom: 57 + Math.floor(i / 4) * 18 + "%",
              rotate: (i % 2 ? 17 : -14) + "deg",
            }}
          >
            <Chocolate kind={kind} />
          </div>
        ))}
        <div className="weave" />
        <div className="rim" />
      </div>
    </div>
  );
}
export function Wonderland() {
  return (
    <div className="sweetscape" aria-hidden>
      {[0, 1].map((i) => (
        <div className={"banks " + (i ? "opposite" : "")} key={i}>
          <div className="puff" />
          <div className="slope" />
          <svg className="candy-tree" viewBox="0 0 220 375">
            {[0, 1].map((j) => (
              <g
                key={j}
                transform={
                  j ? "translate(107 140) scale(.55)" : "translate(4 0)"
                }
              >
                <rect
                  x="76"
                  y="104"
                  width="22"
                  height="260"
                  rx="10"
                  fill="#fff5dd"
                  stroke="#935a48"
                  strokeWidth="4"
                />
                {[160, 195, 230, 265, 300, 335].map((y) => (
                  <path
                    key={y}
                    d={"M78 " + y + "l18 -12v16l-18 12Z"}
                    fill="#ee9693"
                  />
                ))}
                <circle
                  cx="87"
                  cy="95"
                  r="78"
                  fill={j ? "#a3c6ac" : "#f2a1aa"}
                  stroke="#a96454"
                  strokeWidth="4"
                />
                <path
                  d="M86 96C109 80 110 118 85 119C42 121 46 53 96 57C160 61 151 161 77 154C-4 146 -6 35 86 22"
                  fill="none"
                  stroke="#fff7da"
                  strokeWidth="15"
                  strokeLinecap="round"
                />
                <path
                  d="M33 64Q39 46 61 38"
                  stroke="white"
                  strokeWidth="6"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
            ))}
          </svg>
        </div>
      ))}
      <div className="fudge" />
    </div>
  );
}
