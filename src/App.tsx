import { useState, useCallback } from "react";
import { PhaserGame } from "./components/PhaserGame";

type GameState = "menu" | "playing" | "gameover";

export default function App() {
  const [gameState, setGameState] = useState<GameState>("menu");
  const [score, setScore] = useState(0);
  const [fuel, setFuel] = useState(100);

  const handleStartGame = useCallback(() => {
    setGameState("playing");
    setScore(0);
    setFuel(100);
  }, []);

  const handleScoreUpdate = useCallback((newScore: number) => {
    setScore(newScore);
  }, []);

  const handleFuelUpdate = useCallback((newFuel: number) => {
    setFuel(newFuel);
  }, []);

  const handleGameOver = useCallback(() => {
    setGameState("gameover");
  }, []);

  return (
    <div className="size-full min-w-screen min-h-screen flex items-center justify-center bg-black">
      <div className="relative">
        {/* Menu Screen */}
        {gameState === "menu" && (
          <div className="w-[800px] h-[600px] border-4 border-white flex flex-col items-center justify-center gap-8 bg-black">
            <div className="text-center space-y-4">
              <h1
                className="font-mono uppercase tracking-widest"
                style={{ fontSize: "48px", color: "white" }}
              >
                Astro Courier
              </h1>
              <p
                className="font-mono"
                style={{ fontSize: "16px", color: "white" }}
              >
                Deliver packages between space stations
              </p>
            </div>

            <div
              className="font-mono space-y-2 text-center"
              style={{ fontSize: "14px", color: "white" }}
            >
              <p>← → Rotate Ship</p>
              <p>↑ Thrust Forward</p>
              <p>Pick up packages and deliver to blinking stations</p>
              <p>Collect blinking fuel circles to replenish fuel</p>
              <p>Avoid asteroids!</p>
            </div>

            <button
              onClick={handleStartGame}
              className="font-mono uppercase tracking-wider px-8 py-4 border-2 border-white bg-black text-white hover:bg-white hover:text-black transition-colors"
              style={{ fontSize: "20px" }}
            >
              Start Game
            </button>
          </div>
        )}

        {/* Playing State */}
        {gameState === "playing" && (
          <div>
            <PhaserGame
              onScoreUpdate={handleScoreUpdate}
              onGameOver={handleGameOver}
              onFuelUpdate={handleFuelUpdate}
            />

            {/* HUD Overlay */}
            <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
              <div
                className="font-mono space-y-2"
                style={{ fontSize: "20px", color: "white" }}
              >
                <div>SCORE: {score}</div>
                <div className="flex items-center gap-2">
                  <span>FUEL:</span>
                  <div className="w-40 h-6 border-2 border-white">
                    <div
                      className="h-full bg-white transition-all"
                      style={{ width: `${fuel}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Game Over Screen */}
        {gameState === "gameover" && (
          <div className="w-[800px] h-[600px] border-4 border-white flex flex-col items-center justify-center gap-8 bg-black">
            <div className="text-center space-y-4">
              <h1
                className="font-mono uppercase tracking-widest"
                style={{ fontSize: "48px", color: "white" }}
              >
                Game Over
              </h1>
              <p
                className="font-mono"
                style={{ fontSize: "24px", color: "white" }}
              >
                Final Score: {score}
              </p>
              <p
                className="font-mono"
                style={{ fontSize: "16px", color: "white" }}
              >
                {score === 0 && "Better luck next time!"}
                {score === 1 && "Not bad for a first delivery!"}
                {score >= 2 && score < 5 && "You're getting the hang of it!"}
                {score >= 5 && score < 10 && "Impressive piloting skills!"}
                {score >= 10 && "Master courier!"}
              </p>
            </div>

            <button
              onClick={handleStartGame}
              className="font-mono uppercase tracking-wider px-8 py-4 border-2 border-white bg-black text-white hover:bg-white hover:text-black transition-colors"
              style={{ fontSize: "20px" }}
            >
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
