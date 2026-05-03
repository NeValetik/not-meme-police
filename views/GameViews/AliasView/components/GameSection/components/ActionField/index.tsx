"use client";

import { FC } from "react";
import { Button } from "@/components/ui/button";
import { RoundPhase } from "../../utils/machine";
import useWordList from "../../contexts/useWordListContext";

interface ActionFieldProps {
  phase: RoundPhase;
  canStart: boolean;
  onStart: () => void;
  onFinish: () => void;
}

const ActionField: FC<ActionFieldProps> = ({
  phase,
  canStart,
  onStart,
  onFinish,
}) => {
  const { commitCurrent, currentWord } = useWordList();

  if (phase === RoundPhase.Playing) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          variant="default"
          onClick={() => commitCurrent("correct")}
          disabled={!currentWord}
        >
          Correct (+1)
        </Button>
        <Button
          variant="destructive"
          onClick={() => commitCurrent("skipped")}
          disabled={!currentWord}
        >
          Skip (−1)
        </Button>
      </div>
    );
  }

  if (phase === RoundPhase.Finished) {
    return (
      <div className="flex justify-center">
        <Button onClick={onFinish}>Confirm & next team</Button>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <Button onClick={onStart} disabled={!canStart}>
        {canStart ? "Start round" : "Add at least 2 teams"}
      </Button>
    </div>
  );
};

export default ActionField;
