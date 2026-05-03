"use client";

import { FC } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Room } from "@/lib/api/rooms-api";

interface RoomCardProps {
  room: Room;
  onRemove?: (id: string) => void;
  isRemoving?: boolean;
}

const formatAge = (iso: string) => {
  const ms = Date.now() - new Date(iso).getTime();
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

const shortId = (id: string) => id.slice(0, 8);

const RoomCard: FC<RoomCardProps> = ({ room, onRemove, isRemoving }) => {
  const router = useRouter();
  const join = () => router.push(`/games/${room.game}/${room.id}`);

  return (
    <div
      className={cn(
        "group/room flex items-center justify-between gap-2 border border-border bg-background px-2.5 py-1.5 text-xs transition-colors hover:border-primary/50 hover:bg-muted/40"
      )}
    >
      <button
        type="button"
        onClick={join}
        className="flex flex-1 min-w-0 flex-col items-start text-left"
      >
        <span className="font-medium truncate">
          {room.name?.trim() || `Room ${shortId(room.id)}`}
        </span>
        <span className="text-[10px] text-muted-foreground">
          {formatAge(room.createdAt)}
          <span className="opacity-60"> · {shortId(room.id)}</span>
        </span>
      </button>
      <div className="flex items-center gap-1">
        <Button size="xs" type="button" onClick={join}>
          Join
        </Button>
        {onRemove && (
          <Button
            size="icon-xs"
            variant="ghost"
            type="button"
            aria-label="Remove room"
            disabled={isRemoving}
            onClick={(event) => {
              event.stopPropagation();
              onRemove(room.id);
            }}
          >
            ×
          </Button>
        )}
      </div>
    </div>
  );
};

export default RoomCard;
