'use client';

import { FC } from "react";
import { useTeams } from "./hooks/useTeams";
import TeamCard from "../TeamCard";

const TeamsList:FC = () => {

  const {teams, addTeam, removeTeam, addMemberToTeam, removeMemberFromTeam} = useTeams();

  return (
    <div className="flex gap-6">
      {teams.map((team) => (
        <TeamCard key={team.id} {...team} />
      ))}
    </div>
  )
}

export default TeamsList;