import { useEffect, useRef } from "react";
import Phaser from "phaser";
import { GameScene } from "../game/GameScene";

interface PhaserGameProps {
  onScoreUpdate: (score: number) => void;
  onGameOver: () => void;
  onFuelUpdate: (fuel: number) => void;
}

export function PhaserGame({
  onScoreUpdate,
  onGameOver,
  onFuelUpdate,
}: PhaserGameProps) {
  const gameRef = useRef<Phaser.Game | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: containerRef.current,
      backgroundColor: "#000000",
      scene: GameScene,
      physics: {
        default: "arcade",
        arcade: {
          debug: false,
        },
      },
    };

    gameRef.current = new Phaser.Game(config);

    // Pass callbacks to the scene
    gameRef.current.scene.start("GameScene", {
      onScoreUpdate,
      onGameOver,
      onFuelUpdate,
    });

    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, [onScoreUpdate, onGameOver, onFuelUpdate]);

  return <div ref={containerRef} className="border-4 border-white" />;
}
