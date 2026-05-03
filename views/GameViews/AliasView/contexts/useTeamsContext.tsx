"use client";

import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

export interface Team {
  id: string;
  name: string;
  players: string[];
  score: number;
}

interface TeamsContextValue {
  teams: Team[];
  currentTeamIndex: number;
  currentTeam: Team | null;
  addTeam: (name: string, players: string[]) => void;
  removeTeam: (id: string) => void;
  renameTeam: (id: string, name: string) => void;
  setPlayers: (id: string, players: string[]) => void;
  adjustScore: (id: string, delta: number) => void;
  setScore: (id: string, score: number) => void;
  nextTurn: () => void;
  setCurrentTeam: (id: string) => void;
}

const TeamsContext = createContext<TeamsContextValue | null>(null);

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export const TeamsProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [currentTeamIndex, setCurrentTeamIndex] = useState(0);

  const addTeam = useCallback((name: string, players: string[]) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setTeams((prev) => [
      ...prev,
      {
        id: createId(),
        name: trimmed,
        players: players.map((p) => p.trim()).filter(Boolean),
        score: 0,
      },
    ]);
  }, []);

  const removeTeam = useCallback((id: string) => {
    setTeams((prev) => {
      const next = prev.filter((team) => team.id !== id);
      setCurrentTeamIndex((idx) => {
        if (next.length === 0) return 0;
        return idx >= next.length ? 0 : idx;
      });
      return next;
    });
  }, []);

  const renameTeam = useCallback((id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setTeams((prev) =>
      prev.map((team) => (team.id === id ? { ...team, name: trimmed } : team))
    );
  }, []);

  const setPlayers = useCallback((id: string, players: string[]) => {
    setTeams((prev) =>
      prev.map((team) =>
        team.id === id
          ? {
              ...team,
              players: players.map((p) => p.trim()).filter(Boolean),
            }
          : team
      )
    );
  }, []);

  const adjustScore = useCallback((id: string, delta: number) => {
    setTeams((prev) =>
      prev.map((team) =>
        team.id === id ? { ...team, score: team.score + delta } : team
      )
    );
  }, []);

  const setScore = useCallback((id: string, score: number) => {
    setTeams((prev) =>
      prev.map((team) => (team.id === id ? { ...team, score } : team))
    );
  }, []);

  const nextTurn = useCallback(() => {
    setCurrentTeamIndex((idx) => {
      if (teams.length === 0) return 0;
      return (idx + 1) % teams.length;
    });
  }, [teams.length]);

  const setCurrentTeam = useCallback(
    (id: string) => {
      const idx = teams.findIndex((team) => team.id === id);
      if (idx >= 0) setCurrentTeamIndex(idx);
    },
    [teams]
  );

  const currentTeam = teams.length > 0 ? teams[currentTeamIndex] ?? null : null;

  const value = useMemo<TeamsContextValue>(
    () => ({
      teams,
      currentTeamIndex,
      currentTeam,
      addTeam,
      removeTeam,
      renameTeam,
      setPlayers,
      adjustScore,
      setScore,
      nextTurn,
      setCurrentTeam,
    }),
    [
      teams,
      currentTeamIndex,
      currentTeam,
      addTeam,
      removeTeam,
      renameTeam,
      setPlayers,
      adjustScore,
      setScore,
      nextTurn,
      setCurrentTeam,
    ]
  );

  return (
    <TeamsContext.Provider value={value}>{children}</TeamsContext.Provider>
  );
};

const useTeams = () => {
  const ctx = useContext(TeamsContext);
  if (!ctx) {
    throw new Error("useTeams must be used within a TeamsProvider");
  }
  return ctx;
};

export default useTeams;
