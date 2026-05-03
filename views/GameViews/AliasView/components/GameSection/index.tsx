"use client";

import { FC, useEffect, useReducer } from "react";
import ActionField from "./components/ActionField";
import {
  initialRoundMachineState,
  RoundPhase,
  roundMachineReducer,
} from "./utils/machine";
import WordList from "./components/WordList";
import useWordList, {
  WordListProvider,
} from "./contexts/useWordListContext";
import useTeams from "../../contexts/useTeamsContext";

const GameSectionInner: FC = () => {
  const [state, dispatch] = useReducer(
    roundMachineReducer,
    initialRoundMachineState
  );
  const { teams, currentTeam, adjustScore, nextTurn } = useTeams();
  const {
    currentWord,
    pullNext,
    resetRound,
    score,
    correctCount,
    skippedCount,
  } = useWordList();

  useEffect(() => {
    if (state.phase !== RoundPhase.Playing) return;
    if (state.secondsLeft <= 0) {
      dispatch({ type: "TIME_UP" });
      return;
    }
    const timerId = window.setTimeout(() => {
      dispatch({ type: "TIME_TICK" });
    }, 1000);
    return () => window.clearTimeout(timerId);
  }, [state.phase, state.secondsLeft]);

  const canStart = teams.length >= 2;

  const handleStart = () => {
    if (!canStart) return;
    resetRound();
    pullNext();
    dispatch({ type: "START" });
  };

  const handleFinish = () => {
    if (currentTeam) {
      adjustScore(currentTeam.id, score);
    }
    nextTurn();
    resetRound();
    dispatch({ type: "RESET" });
  };

  return (
    <section className="flex flex-col flex-1 min-h-0 gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-medium uppercase tracking-wide">Round</h2>
        <p className="text-xs text-muted-foreground">
          {currentTeam ? (
            <>
              On turn:{" "}
              <span className="text-foreground font-medium">
                {currentTeam.name}
              </span>
            </>
          ) : (
            "No team selected"
          )}
        </p>
      </div>

      <div className="flex items-center justify-center gap-6 text-xs">
        <span>
          Time left:{" "}
          <span className="font-medium text-foreground">
            {state.secondsLeft}s
          </span>
        </span>
        <span>
          Round score:{" "}
          <span className="font-medium text-foreground">{score}</span>
        </span>
        <span className="text-muted-foreground">
          ✓ {correctCount} · ✗ {skippedCount}
        </span>
      </div>

      {state.phase === RoundPhase.Playing && (
        <div className="flex items-center justify-center min-h-16">
          <p className="text-2xl font-medium">
            {currentWord ?? "No more words"}
          </p>
        </div>
      )}

      {state.phase === RoundPhase.Finished && (
        <p className="text-xs text-muted-foreground text-center">
          Tap a word to flip its result, then confirm.
        </p>
      )}

      <WordList editable={state.phase === RoundPhase.Finished} />

      <ActionField
        phase={state.phase}
        canStart={canStart}
        onStart={handleStart}
        onFinish={handleFinish}
      />
    </section>
  );
};

const GameSection: FC = () => {
  return (
    <WordListProvider>
      <GameSectionInner />
    </WordListProvider>
  );
};

export default GameSection;
