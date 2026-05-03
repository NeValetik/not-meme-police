"use client";

import { FC } from "react";
import GamesList from "./components/GamesList";

const GamesPageView: FC = () => {
  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-base font-medium">Games</h1>
        <p className="text-xs text-muted-foreground">
          Pick a game and join an active room or spin up a new one.
        </p>
      </header>
      <GamesList />
    </div>
  );
};

export default GamesPageView;
