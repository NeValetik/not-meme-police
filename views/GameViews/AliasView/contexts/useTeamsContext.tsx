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
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { teamsApi, type Team } from "@/lib/api/teams-api";

export type { Team } from "@/lib/api/teams-api";

interface TeamsContextValue {
  teams: Team[];
  isLoading: boolean;
  error: Error | null;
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
  isMutating: boolean;
}

const TeamsContext = createContext<TeamsContextValue | null>(null);

const TEAMS_QUERY_KEY = ["alias", "teams"] as const;

export const TeamsProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const [currentTeamIndex, setCurrentTeamIndex] = useState(0);

  const { data, isLoading, error } = useQuery({
    queryKey: TEAMS_QUERY_KEY,
    queryFn: () => teamsApi.list({ limit: 100 }),
  });
  const teams = useMemo(() => data?.data ?? [], [data]);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: TEAMS_QUERY_KEY });

  const writeOptimistic = (updater: (rows: Team[]) => Team[]) => {
    queryClient.setQueryData<typeof data>(TEAMS_QUERY_KEY, (prev) => {
      if (!prev) return prev;
      const next = updater(prev.data);
      return {
        ...prev,
        data: next,
        meta: { ...prev.meta, total: next.length, count: next.length },
      };
    });
  };

  const createMutation = useMutation({
    mutationFn: teamsApi.create,
    onSuccess: () => invalidate(),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<Pick<Team, "name" | "players" | "score">>;
    }) => teamsApi.update(id, patch),
    onMutate: async ({ id, patch }) => {
      await queryClient.cancelQueries({ queryKey: TEAMS_QUERY_KEY });
      const snapshot = queryClient.getQueryData<typeof data>(TEAMS_QUERY_KEY);
      writeOptimistic((rows) =>
        rows.map((row) => (row.id === id ? { ...row, ...patch } : row))
      );
      return { snapshot };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.snapshot) {
        queryClient.setQueryData(TEAMS_QUERY_KEY, ctx.snapshot);
      }
    },
    onSettled: () => invalidate(),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => teamsApi.remove(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: TEAMS_QUERY_KEY });
      const snapshot = queryClient.getQueryData<typeof data>(TEAMS_QUERY_KEY);
      writeOptimistic((rows) => rows.filter((row) => row.id !== id));
      setCurrentTeamIndex((idx) => {
        const remaining = (snapshot?.data ?? []).filter((row) => row.id !== id);
        if (remaining.length === 0) return 0;
        return idx >= remaining.length ? 0 : idx;
      });
      return { snapshot };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.snapshot) {
        queryClient.setQueryData(TEAMS_QUERY_KEY, ctx.snapshot);
      }
    },
    onSettled: () => invalidate(),
  });

  const addTeam = useCallback(
    (name: string, players: string[]) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      createMutation.mutate({
        name: trimmed,
        players: players.map((p) => p.trim()).filter(Boolean),
      });
    },
    [createMutation]
  );

  const removeTeam = useCallback(
    (id: string) => removeMutation.mutate(id),
    [removeMutation]
  );

  const renameTeam = useCallback(
    (id: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      updateMutation.mutate({ id, patch: { name: trimmed } });
    },
    [updateMutation]
  );

  const setPlayers = useCallback(
    (id: string, players: string[]) => {
      updateMutation.mutate({
        id,
        patch: { players: players.map((p) => p.trim()).filter(Boolean) },
      });
    },
    [updateMutation]
  );

  const adjustScore = useCallback(
    (id: string, delta: number) => {
      const current = teams.find((t) => t.id === id)?.score ?? 0;
      updateMutation.mutate({ id, patch: { score: current + delta } });
    },
    [teams, updateMutation]
  );

  const setScore = useCallback(
    (id: string, score: number) => {
      updateMutation.mutate({ id, patch: { score } });
    },
    [updateMutation]
  );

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

  const safeIndex =
    teams.length === 0 ? 0 : Math.min(currentTeamIndex, teams.length - 1);
  const currentTeam = teams.length > 0 ? teams[safeIndex] ?? null : null;

  const value = useMemo<TeamsContextValue>(
    () => ({
      teams,
      isLoading,
      error: (error as Error | null) ?? null,
      currentTeamIndex: safeIndex,
      currentTeam,
      addTeam,
      removeTeam,
      renameTeam,
      setPlayers,
      adjustScore,
      setScore,
      nextTurn,
      setCurrentTeam,
      isMutating:
        createMutation.isPending ||
        updateMutation.isPending ||
        removeMutation.isPending,
    }),
    [
      teams,
      isLoading,
      error,
      safeIndex,
      currentTeam,
      addTeam,
      removeTeam,
      renameTeam,
      setPlayers,
      adjustScore,
      setScore,
      nextTurn,
      setCurrentTeam,
      createMutation.isPending,
      updateMutation.isPending,
      removeMutation.isPending,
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
