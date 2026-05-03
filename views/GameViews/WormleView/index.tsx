import { FC } from "react";
import TeamsSection from "./components/TeamsSection";
import GameSection from "./components/GameSection";

const WormleView: FC = () => {
  return (
    <div>
      <TeamsSection />
      <GameSection />
    </div>
  );
};

export default WormleView;