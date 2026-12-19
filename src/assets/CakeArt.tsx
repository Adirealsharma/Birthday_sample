function Berry({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ") rotate(" + angle + ")"}>
      <path
        d="M0 18C-36 -6 -13 -28 0 -17C19 -28 31 1 0 18Z"
        fill="#e66570"
        stroke="#ac4150"
        strokeWidth="2"
      />
      <path
        d="M0 -14l-12 -9 9 2 4 -8 4 9 10 -3 -7 10Z"
        fill="#779362"
        stroke="none"
      />
      <path
        d="M-8 -7v2M4 -9v2M-3 2v2M10 -2v2"
        stroke="#ffe4ad"
        strokeWidth="3"
      />
    </g>
  );
}
function Candle({ i, spent }: { i: number; spent: boolean }) {
  const wax = ["#e88690", "#98b79a", "#f7bc57", "#b8a5cf", "#e88690"];
  return (
    <g
      className={spent ? "spent" : "burning"}
      transform={
        "translate(" + (104 + 48 * i) + " " + (92 + Math.abs(2 - i) * 9) + ")"
      }
    >
      <rect
        x="-9"
        width="18"
        height="87"
        rx="5"
        fill={wax[i]}
        stroke="#99574d"
        strokeWidth="2.4"
      />
      {[12, 30, 48, 66].map((y) => (
        <path
          key={y}
          d={"M-7 " + y + "l14 -9v8l-14 9Z"}
          fill="#fff2ce"
          stroke="none"
        />
      ))}
      <path d="M0 0V-14" stroke="#674034" strokeWidth="3" />
      <g className="ember">
        <g className="wind-flame">
          <circle cy="-30" r="69" fill="url(#halo)" stroke="none" />
          <g
            className="flame"
            style={{
              animationDuration: 0.64 + i * 0.119 + "s",
              animationDelay: -i * 0.37 + "s",
            }}
            stroke="none"
          >
            <path
              d="M0 -10C-26 -14 -6 -38 2 -56C4 -39 27 -16 0 -10"
              fill="url(#fire)"
            />
            <path d="M0 -10Q-13 -13 0 -36Q14 -13 0 -10" fill="#fffce0" />
          </g>
        </g>
      </g>
      <path
        className="smoke"
        d={
          i % 2 ? "M0 -12C-23 -34 23 -44 -7 -74" : "M0 -12C21 -32 -21 -51 4 -73"
        }
        fill="none"
        stroke="#fff6e0"
        strokeWidth="4"
        opacity="0"
      />
    </g>
  );
}
export default function CakeArt({ out }: { out: number }) {
  return (
    <svg
      className="shortcake"
      viewBox="0 0 400 395"
      aria-hidden
      stroke="#884f46"
      strokeWidth="3.5"
      strokeLinecap="round"
    >
      <defs>
        <radialGradient id="halo">
          <stop stopColor="#fff7a9" stopOpacity=".93" />
          <stop offset=".44" stopColor="#ffba43" stopOpacity=".32" />
          <stop offset="1" stopColor="#ffa948" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fire" x2="0" y2="1">
          <stop stopColor="#ff8b25" />
          <stop offset=".75" stopColor="#ffde49" />
          <stop offset="1" stopColor="#fff8bd" />
        </linearGradient>
        <linearGradient id="icing">
          <stop stopColor="#de8589" />
          <stop offset=".43" stopColor="#ffcecc" />
          <stop offset="1" stopColor="#ed939e" />
        </linearGradient>
      </defs>
      <ellipse
        cx="200"
        cy="361"
        rx="184"
        ry="28"
        stroke="none"
        fill="#63243838"
      />
      <path
        d="M174 311Q187 346 129 352C95 380 305 380 271 352Q213 346 226 311"
        fill="#b4c7aa"
      />
      <ellipse cx="200" cy="302" rx="187" ry="40" fill="#b9cdb4" />
      <ellipse cx="200" cy="294" rx="187" ry="39" fill="#fff2cc" />
      <path d="M42 184V287C42 338 358 338 358 287V184Z" fill="url(#icing)" />
      <path
        d="M44 259C90 303 310 303 356 259"
        stroke="#ffebc8"
        strokeWidth="11"
        fill="none"
      />
      <path
        d="M42 174C31 226 66 242 71 212C82 193 76 260 103 249C123 246 104 204 134 224C153 244 162 213 178 231C186 246 176 264 198 264C226 265 205 206 234 227C258 250 264 201 280 225C292 263 311 226 313 210C326 181 341 273 358 202L358 174"
        fill="#fff2d8"
      />
      <ellipse cx="200" cy="174" rx="158" ry="39" fill="#fff6de" />
      {[0, 1, 2, 3, 4].map((i) => (
        <Candle spent={i < out} key={i} i={i} />
      ))}
      {Array.from({ length: 19 }, (_, i) => (
        <ellipse
          key={i}
          cx={50 + i * 16.65}
          cy={290 + 32 * Math.sin((i * Math.PI) / 18)}
          rx="11"
          ry="9"
          fill="#fff3ce"
          stroke="#c37a69"
          strokeWidth="1.6"
        />
      ))}
      {[64, 132, 200, 268, 336].map((x, i) => (
        <Berry
          key={x}
          x={x}
          y={171 + 31 * Math.sin((i * Math.PI) / 4)}
          angle={i * 12 - 24}
        />
      ))}
      {[98, 166, 234, 302].map((x, i) => (
        <path
          key={x}
          transform={
            "translate(" + x + " " + (192 + (i === 1 || i === 2 ? 9 : 0)) + ")"
          }
          d="M-15 0C-22 -11 -6 -10 0 -30C3 -12 24 -8 15 2Q0 11 -15 0"
          fill="#fff4d6"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}
