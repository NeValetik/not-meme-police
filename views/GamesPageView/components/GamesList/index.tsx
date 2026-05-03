"use client";

import { FC } from "react";
import { ClientGame } from "@/views/GameViews/types";
import { GamepadIcon } from "@/components/ui/gamepad-icon";
import GameSection from "../GameSection";

interface GameMeta {
  game: ClientGame;
  label: string;
  description: string;
}

const GAMES: GameMeta[] = [
  {
    game: ClientGame.Alias,
    label: "Alias",
    description:
      "Hot-seat word guessing. Add teams, take turns, score the round.",
  },
  {
    game: ClientGame.Wormle,
    label: "Wormle",
    description: "Wormle game lobby.",
  },
];

const GamesList: FC = () => {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {GAMES.map((meta) => (
        <GameSection
          key={meta.game}
          game={meta.game}
          label={meta.label}
          description={meta.description}
          icon={<GamepadIcon className="size-5" />}
        />
      ))}
    </div>
  );
};

export default GamesList;
