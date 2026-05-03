"use client";

import { FC } from "react";
import { cn } from "@/lib/utils";
import { WordStatus } from "../../contexts/useWordListContext";

interface WordCardProps {
  word: string;
  status: WordStatus;
  onToggle?: () => void;
}

const WordCard: FC<WordCardProps> = ({ word, status, onToggle }) => {
  const interactive = Boolean(onToggle);
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={!interactive}
      className={cn(
        "border px-2 py-1 text-xs transition-colors",
        status === "correct"
          ? "border-primary/40 bg-primary/10 text-primary"
          : "border-destructive/40 bg-destructive/10 text-destructive line-through",
        interactive && "cursor-pointer hover:opacity-80"
      )}
    >
      {word}
    </button>
  );
};

export default WordCard;
