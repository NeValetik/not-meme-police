"use client";

import { FC } from "react";
import WordCard from "../WordCard";
import useWordList from "../../contexts/useWordListContext";

interface WordListProps {
  editable?: boolean;
}

const WordList: FC<WordListProps> = ({ editable = false }) => {
  const { entries, toggleStatus } = useWordList();

  if (entries.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">No words played yet.</p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {entries.map((entry) => (
        <WordCard
          key={entry.id}
          word={entry.word}
          status={entry.status}
          onToggle={editable ? () => toggleStatus(entry.id) : undefined}
        />
      ))}
    </div>
  );
};

export default WordList;
