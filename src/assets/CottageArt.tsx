function plants(count: number, x: number, y: number, scale: number) {
  return Array.from({ length: count }, (_, i) => (
    <g
      key={i}
      transform={
        "translate(" +
        (x + i * 17) +
        " " +
        (y - 11 * Math.sin(i * 4)) +
        ") scale(" +
        scale +
        ") rotate(" +
        Math.sin(i) * 23 +
        ")"
      }
    >
      <path d="M0 0V38" stroke="#648056" strokeWidth="3" />
      <path
        d="M0 30Q-20 24 -18 10Q-4 9 0 30Q8 14 20 17Q11 32 0 30"
        fill="#648056"
      />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse
          key={a}
          rx="6"
          ry="9"
          cy="-8"
          transform={"rotate(" + a + ")"}
          fill={["#fff3db", "#ea8482", "#ffb3ad"][i % 3]}
        />
      ))}
      <circle r="5" fill="#e69b41" />
    </g>
  ));
}
export function Landscape() {
  return (
    <svg
      className="land"
      viewBox="0 0 1600 900"
      preserveAspectRatio="none"
      aria-hidden
    >
      <circle cx="1250" cy="175" r="88" fill="#fff8d7" />
      <g fill="#fff9e6" opacity=".75" className="cloud">
        <path d="M65 201Q64 150 144 155C138 55 319 52 322 156Q402 139 400 201Z" />
        <path d="M1100 285Q1096 230 1187 243C1210 158 1330 158 1351 237Q1450 224 1464 285Z" />
      </g>
      <path fill="#bbca9b" d="M0 410Q225 316 710 607Q1180 310 1600 434V900H0" />
      <path fill="#9eb381" d="M0 561Q500 392 890 666Q1400 481 1600 533V900H0" />
      <path fill="#d5dba0" d="M0 755Q800 464 1600 746V900H0" />
      <path fill="#f5d4a3" d="M752 520Q765 803 519 900H1111Q840 803 855 520" />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(1600) scale(-1 1)" : ""}>
          <path
            d="M0 680Q65 351 0 82L120 55L101 313L243 159L103 394Q95 549 165 680"
            fill="#99704e"
          />
          {[0, 1, 2, 3, 4].map((k) => (
            <circle
              key={k}
              cx={k * 82}
              cy={228 - k * 57}
              r={150 - k * 10}
              fill={["#759465", "#89a36c", "#a8b87a"][k % 3]}
            />
          ))}
          <path
            d="M0 900V708Q112 661 157 763Q245 644 326 811Q470 764 490 900"
            fill="#819b66"
          />
          <svg
            width="440"
            height="202"
            x="0"
            y="698"
            viewBox="0 698 440 202"
            preserveAspectRatio="xMidYMax meet"
            overflow="visible"
          >
            {plants(16, 14, 798, 1.58)}
            {plants(20, 60, 865, 1.4)}
          </svg>
        </g>
      ))}
    </svg>
  );
}
export function House() {
  return (
    <svg viewBox="0 0 800 640" aria-hidden>
      <defs>
        <linearGradient id="wall" x2="0" y2="1">
          <stop stopColor="#edaf77" />
          <stop offset=".74" stopColor="#ffe8ba" />
          <stop offset="1" stopColor="#ebb77f" />
        </linearGradient>
        <radialGradient id="light">
          <stop stopColor="#fffbd2" />
          <stop offset="1" stopColor="#ffc45c" />
        </radialGradient>
        <pattern
          id="tiles"
          width="64"
          height="54"
          patternUnits="userSpaceOnUse"
        >
          <rect width="64" height="54" fill="#c96751" />
          <path
            d="M-32 0Q0 54 32 0Q64 54 96 0M0 27Q32 81 64 27"
            stroke="#994c40"
            strokeWidth="3"
            fill="#e68b69"
          />
        </pattern>
      </defs>
      <ellipse
        cx="400"
        cy="543"
        rx="382"
        ry="41"
        fill="#6b673f"
        opacity=".24"
      />
      <g stroke="#804a39" strokeWidth="5" strokeLinejoin="round">
        <path fill="#bf7560" d="M553 37H624V231H553Z" />
        <rect x="544" y="22" width="89" height="30" rx="7" fill="#e59b7e" />
        <path fill="url(#wall)" d="M79 539V270L400 58L721 270V539Z" />
        <path
          fill="url(#tiles)"
          d="M19 301Q111 71 222 70H578Q685 72 781 301Z"
        />
        <path d="M24 300H776" strokeWidth="21" strokeLinecap="round" />
        <path
          fill="url(#wall)"
          d="M202 318V294L400 38L598 294V318H202Z"
          stroke="none"
        />
        <path
          d="M198 295L400 34L602 295"
          fill="none"
          strokeWidth="36"
          strokeLinecap="round"
        />
        <path
          d="M198 287L400 26L602 287"
          fill="none"
          stroke="#df8260"
          strokeWidth="21"
          strokeLinecap="round"
        />
        <circle cx="400" cy="182" r="52" fill="#c37d51" />
        <circle className="lit" cx="400" cy="182" r="41" fill="url(#light)" />
        <path d="M400 141V223M359 182H441" />
        <path d="M296 544V372A104 104 0 0 1 504 372V544Z" fill="#ac6945" />
        <rect x="272" y="542" width="256" height="22" rx="8" fill="#d99b70" />
        {[112, 568].map((x) => (
          <g key={x} transform={"translate(" + x + " 331)"}>
            <rect
              x="-10"
              y="-10"
              width="140"
              height="143"
              rx="17"
              fill="#b87a53"
            />
            <rect
              className="lit"
              width="120"
              height="120"
              rx="9"
              fill="url(#light)"
            />
            <path d="M60 0V120M0 60H120" strokeWidth="7" />
            <rect
              x="-15"
              y="123"
              width="150"
              height="37"
              rx="7"
              fill="#aa664e"
            />
            <g stroke="none">{plants(8, 0, 103, 0.85)}</g>
          </g>
        ))}
      </g>
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(800) scale(-1 1)" : ""}>
          <path
            fill="#7e995e"
            d="M0 553Q-5 462 61 492Q108 419 152 511Q220 470 255 554"
          />
          {plants(14, 9, 524, 0.93)}
          {plants(6, 100, 562, 0.65)}
        </g>
      ))}
    </svg>
  );
}
export function Door() {
  return (
    <svg className="wood" viewBox="0 0 180 260" aria-hidden>
      <defs>
        <pattern
          id="planks"
          width="36"
          height="260"
          patternUnits="userSpaceOnUse"
        >
          <rect width="36" height="260" fill="#b5683e" />
          <path d="M2 0V260" stroke="#79432c" strokeWidth="4" />
          <path
            d="M6 0V260M16 0Q22 37 12 89T19 260M28 0Q23 160 31 260"
            stroke="#d99558"
            fill="none"
            strokeWidth="2"
          />
        </pattern>
      </defs>
      <path d="M0 260V90A90 90 0 0 1 180 90V260Z" fill="url(#planks)" />
      <path
        fill="url(#light)"
        stroke="#713d30"
        strokeWidth="6"
        d="M90 89C12 37 72 9 90 37C116 9 163 41 90 89Z"
      />
      <path
        d="M35 131L90 98L145 131"
        fill="none"
        stroke="#ffe0a0"
        strokeWidth="3"
      />
      <rect
        x="21"
        y="124"
        width="138"
        height="51"
        rx="9"
        fill="#ffebbf"
        stroke="#79432c"
        strokeWidth="4"
      />
      <text
        x="90"
        y="158"
        textAnchor="middle"
        fontSize="27"
        fontFamily="Fraunces"
        fill="#63392c"
      >
        Knock
      </text>
      <circle
        cx="151"
        cy="199"
        r="13"
        fill="#f8be56"
        stroke="#713d30"
        strokeWidth="4"
      />
      <circle cx="148" cy="195" r="4" fill="#fff0bd" />
    </svg>
  );
}
