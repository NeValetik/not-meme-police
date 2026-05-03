"use client";

import { FC, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ClientGame } from "@/views/GameViews/types";
import { roomsApi } from "@/lib/api/rooms-api";
import ConnectDialog from "../ConnectDialog";
import RoomCard from "../RoomCard";

interface GameSectionProps {
  game: ClientGame;
  label: string;
  description: string;
  icon: ReactNode;
}

const ROOMS_QUERY_KEY = (game: ClientGame) =>
  ["lobby", "rooms", game] as const;

const ROOM_REFRESH_MS = 10_000;

const GameSection: FC<GameSectionProps> = ({
  game,
  label,
  description,
  icon,
}) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const roomsQuery = useQuery({
    queryKey: ROOMS_QUERY_KEY(game),
    queryFn: () => roomsApi.list({ game, limit: 50 }),
    refetchInterval: ROOM_REFRESH_MS,
    refetchOnWindowFocus: true,
  });
  const rooms = roomsQuery.data?.data ?? [];

  const createRoom = useMutation({
    mutationFn: () => roomsApi.upsert({ game }),
    onSuccess: (room) => {
      queryClient.invalidateQueries({ queryKey: ROOMS_QUERY_KEY(game) });
      router.push(`/games/${game}/${room.id}`);
    },
    onError: () => toast.error("Couldn't create the room. Try again."),
  });

  const removeRoom = useMutation({
    mutationFn: (id: string) => roomsApi.remove(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ROOMS_QUERY_KEY(game) }),
    onError: () => toast.error("Couldn't remove that room."),
  });

  const handleJoinByCode = async ({
    roomId,
    name,
  }: {
    roomId?: string;
    name?: string;
  }) => {
    if (!roomId || !name) {
      toast.error("Enter both your name and a room code");
      return false;
    }
    try {
      await roomsApi.upsert({ id: roomId.trim(), game });
    } catch {
      // Best-effort: still navigate; layout will handle the rest
    }
    if (typeof window !== "undefined") {
      localStorage.setItem("name", name);
    }
    router.push(`/games/${game}/${roomId.trim()}`);
  };

  return (
    <article className="flex flex-col gap-3 border border-border bg-background/40 p-4">
      <header className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-foreground/70">{icon}</span>
            <h2 className="text-sm font-medium">{label}</h2>
          </div>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        <Button
          size="sm"
          onClick={() => createRoom.mutate()}
          disabled={createRoom.isPending}
        >
          {createRoom.isPending ? "Creating…" : "Create room"}
        </Button>
      </header>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
            Active rooms
          </span>
          <span className="text-[10px] text-muted-foreground">
            {roomsQuery.isLoading
              ? "loading…"
              : `${rooms.length} live`}
          </span>
        </div>
        {roomsQuery.error ? (
          <p className="text-xs text-destructive">
            Couldn&apos;t load rooms. Refresh to try again.
          </p>
        ) : rooms.length === 0 && !roomsQuery.isLoading ? (
          <p className="text-xs text-muted-foreground">
            No active rooms — create one to get started.
          </p>
        ) : (
          <div className="grid gap-1.5 sm:grid-cols-2">
            {rooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                onRemove={(id) => removeRoom.mutate(id)}
                isRemoving={removeRoom.isPending}
              />
            ))}
          </div>
        )}
      </div>

      <footer className="flex items-center justify-between border-t border-border pt-2 text-xs text-muted-foreground">
        <span>Got a room code?</span>
        <ConnectDialog game={game} handleSubmit={handleJoinByCode} />
      </footer>
    </article>
  );
};

export default GameSection;
