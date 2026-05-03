"use client";

import { apiFetch } from "./client";

export interface Room {
  id: string;
  game: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RoomsPage {
  data: Room[];
  meta: { total: number; limit: number; offset: number; count: number };
}

export const roomsApi = {
  list: (params?: { game?: string; limit?: number; offset?: number }) => {
    const query = new URLSearchParams();
    if (params?.game) query.set("game", params.game);
    if (params?.limit != null) query.set("limit", String(params.limit));
    if (params?.offset != null) query.set("offset", String(params.offset));
    const qs = query.toString();
    return apiFetch<RoomsPage>(`/api/rooms${qs ? `?${qs}` : ""}`);
  },
  upsert: (input: { id?: string; game: string; name?: string | null }) =>
    apiFetch<Room>("/api/rooms", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  remove: (id: string) =>
    apiFetch<void>(`/api/rooms/${id}`, { method: "DELETE" }),
};
