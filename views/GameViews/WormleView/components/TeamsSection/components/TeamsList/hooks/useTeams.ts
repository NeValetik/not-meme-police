'use client';

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import getTeams from "../../../actions";

interface Team {
  id: string;
  color: string;
  score: number;
  membersIds: string[];
}

export const useTeams = () => {
  const { game, room } = useParams();
  const queryClient = useQueryClient();

  const queryKey = ["teams", game, room];

  const { data: teams = [], isLoading, error } = useQuery<Team[]>({
    queryKey,
    queryFn: () => getTeams(game as string, room as string),
    enabled: !!game && !!room,
  });

  const setTeams = (updater: (prev: Team[]) => Team[]) => {
    queryClient.setQueryData<Team[]>(queryKey, (old) => updater(old ?? []));
  };

  const addTeam = (team: Team) => {
    setTeams((prev) => [...prev, team]);
  };

  const removeTeam = (id: string) => {
    setTeams((prev) => prev.filter((team) => team.id !== id));
  };

  const addMemberToTeam = (teamId: string, memberId: string) => {
    setTeams((prev) =>
      prev.map((team) =>
        team.id === teamId
          ? { ...team, membersIds: [...team.membersIds, memberId] }
          : team
      )
    );
  };

  const removeMemberFromTeam = (teamId: string, memberId: string) => {
    setTeams((prev) =>
      prev.map((team) =>
        team.id === teamId
          ? { ...team, membersIds: team.membersIds.filter((id) => id !== memberId) }
          : team
      )
    );
  };

  useEffect(() => {
    if (isLoading) return;

    const name = localStorage.getItem("name");
    if (!name) return;

    if (teams.length === 0) {
      addTeam({
        id: crypto.randomUUID(),
        color: "#6366f1",
        score: 0,
        membersIds: [name],
      });
      return;
    }

    const alreadyInTeam = teams.some((team) =>
      team.membersIds.includes(name)
    );

    if (!alreadyInTeam) {
      addMemberToTeam(teams[0].id, name);
    }
  }, [teams, isLoading]);

  return {
    teams,
    isLoading,
    error,
    addTeam,
    removeTeam,
    addMemberToTeam,
    removeMemberFromTeam,
  };
};

export default useTeams;
