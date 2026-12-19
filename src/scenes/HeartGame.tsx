import { Heart } from "lucide-react";
import { useState } from "react";
import Garden from "../components/Garden";
import Teddy from "../components/Teddy";
import { birthdayConfig } from "../config/birthdayConfig";
const spots = [
  [23, 20],
  [70, 55],
  [46, 32],
  [25, 65],
  [65, 18],
];
export default function HeartGame() {
  const [score, setScore] = useState(0);
  const done = score === spots.length;
  return (
    <>
      <Garden />
      <h1 className="game-title">
        {done ? "You caught them all!" : "Catch the hearts"}
      </h1>
      <p aria-live="polite">
        {done
          ? birthdayConfig.compliments[0]
          : score + " of " + spots.length + " hearts"}
      </p>
      <div className="field">
        <div className="coach">
          <Teddy pose={done ? "celebrate" : "wave"} />
        </div>
        {!done && (
          <button
            className="catch"
            autoFocus
            aria-label="Catch heart"
            onClick={() => setScore(score + 1)}
            style={{ left: spots[score][0] + "%", top: spots[score][1] + "%" }}
          >
            <Heart size={58} fill="#f78d9f" stroke="#9a4646" />
          </button>
        )}
      </div>
      {done && (
        <button
          autoFocus
          className="hello rounded-full"
          onClick={() => setScore(0)}
        >
          Play again
        </button>
      )}
    </>
  );
}
