"use client";

import { FC } from "react";
import useTeams from "../../contexts/useTeamsContext";
import AddTeamForm from "./components/AddTeamForm";
import TeamCard from "./components/TeamCard";

const TeamsSection: FC = () => {
  const { teams, currentTeamIndex, isLoading, error } = useTeams();

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-medium uppercase tracking-wide">Teams</h2>
        <span className="text-xs text-muted-foreground">
          {teams.length} {teams.length === 1 ? "team" : "teams"}
        </span>
      </div>
      <AddTeamForm />
      {error ? (
        <p className="text-xs text-destructive">
          Failed to load teams: {error.message}
        </p>
      ) : isLoading ? (
        <p className="text-xs text-muted-foreground">Loading teams…</p>
      ) : teams.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          Add at least two teams to start a round.
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {teams.map((team, index) => (
            <TeamCard
              key={team.id}
              team={team}
              isCurrent={index === currentTeamIndex}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default TeamsSection;
