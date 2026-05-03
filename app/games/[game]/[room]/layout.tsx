'use client';

import { FC, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ConnectDialog from "@/views/GamesPageView/components/ConnectDialog";
import { toast } from "sonner";
import { useTranslation } from "@/i18n/client";
import { roomsApi } from "@/lib/api/rooms-api";

const GameLayout:FC<{children: React.ReactNode}> = ({ children }) => {
  const { game, room } = useParams();
  const connect = useTranslation("connect");

  useEffect(() => {
    if (typeof game !== "string" || typeof room !== "string") return;
    roomsApi.upsert({ id: room, game }).catch(() => {
      // Lobby visibility is best-effort; gameplay still works without it.
    });
  }, [game, room]);

  const [ connetOpen, setConnectOpen ] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }
    return !localStorage.getItem("name");
  });

  const handleSubmit = ({ name }: { name?: string }) => {
    if (!name) {
      toast.error(connect.nameRequired);
      return;
    }
    localStorage.setItem('name', name || '');
    setConnectOpen(false);
  }
  return (
    <div className="flex flex-col flex-1 min-h-0">
      {children}
      {connetOpen && 
        <ConnectDialog 
          game={game as string}
          roomIdProp={room as string}
          isOpen={connetOpen} 
          onOpenChange={setConnectOpen} 
          handleSubmit={handleSubmit} 
        />
      }
    </div>
  )
}

export default GameLayout;