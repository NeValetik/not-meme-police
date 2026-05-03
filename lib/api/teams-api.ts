"use client";

import { apiFetch } from "./client";

export interface Team {
  id: string;
  name: string;
  players: string[];
  score: number;
  createdAt: string;
  updatedAt: string;
}

export interface TeamsPage {
  data: Team[];
  meta: { total: number; limit: number; offset: number; count: number };
}

export const teamsApi = {
  list: (params?: { limit?: number; offset?: number }) => {
    const query = new URLSearchParams();
    if (params?.limit != null) query.set("limit", String(params.limit));
    if (params?.offset != null) query.set("offset", String(params.offset));
    const qs = query.toString();
    return apiFetch<TeamsPage>(`/api/teams${qs ? `?${qs}` : ""}`);
  },
  create: (input: { name: string; players: string[]; score?: number }) =>
    apiFetch<Team>("/api/teams", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  update: (
    id: string,
    patch: Partial<Pick<Team, "name" | "players" | "score">>
  ) =>
    apiFetch<Team>(`/api/teams/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  remove: (id: string) =>
    apiFetch<void>(`/api/teams/${id}`, { method: "DELETE" }),
};
