import { FC } from "react";
import TeamsSection from "./components/TeamsSection";
import GameSection from "./components/GameSection";
import { TeamsProvider } from "./contexts/useTeamsContext";

const AliasView: FC<{ room: string }> = (props) => {
  const { room } = props;
  return (
    <TeamsProvider>
      <div className="flex flex-1 flex-col h-full min-h-0 gap-4 p-4">
        <p className="text-xs text-muted-foreground">Room: {room}</p>
        <div className="flex flex-col flex-1 min-h-0 gap-6">
          <TeamsSection />
          <GameSection />
        </div>
      </div>
    </TeamsProvider>
  );
};

export default AliasView;
