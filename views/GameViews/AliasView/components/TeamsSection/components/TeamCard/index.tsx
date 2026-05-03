"use client";

import { FC, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import useTeams, { Team } from "../../../../contexts/useTeamsContext";

interface TeamCardProps {
  team: Team;
  isCurrent: boolean;
}

const TeamCard: FC<TeamCardProps> = ({ team, isCurrent }) => {
  const {
    removeTeam,
    renameTeam,
    setPlayers,
    adjustScore,
    setScore,
    setCurrentTeam,
  } = useTeams();

  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(team.name);
  const [draftPlayers, setDraftPlayers] = useState(team.players.join(", "));
  const [scoreDraft, setScoreDraft] = useState(String(team.score));

  useEffect(() => {
    setScoreDraft(String(team.score));
  }, [team.score]);

  const startEdit = () => {
    setDraftName(team.name);
    setDraftPlayers(team.players.join(", "));
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setIsEditing(false);
  };

  const saveEdit = () => {
    renameTeam(team.id, draftName);
    setPlayers(
      team.id,
      draftPlayers
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean)
    );
    setIsEditing(false);
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-2 border border-border p-3",
        isCurrent && "border-primary bg-primary/5"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 min-w-0 flex-1">
          {isEditing ? (
            <>
              <Input
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                placeholder="Team name"
              />
              <Input
                value={draftPlayers}
                onChange={(event) => setDraftPlayers(event.target.value)}
                placeholder="Players (comma separated)"
              />
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <p className="text-xs font-medium truncate">{team.name}</p>
                {isCurrent && (
                  <span className="text-[10px] uppercase tracking-wide text-primary">
                    On turn
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground truncate">
                {team.players.length > 0
                  ? team.players.join(", ")
                  : "No players"}
              </p>
            </>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-xs"
            type="button"
            onClick={() => adjustScore(team.id, -1)}
            aria-label="Decrease score"
          >
            -
          </Button>
          <Input
            className="w-12 text-center"
            type="number"
            value={scoreDraft}
            onChange={(event) => setScoreDraft(event.target.value)}
            onBlur={() => {
              const next = Number(scoreDraft);
              if (Number.isNaN(next) || next === team.score) {
                setScoreDraft(String(team.score));
                return;
              }
              setScore(team.id, next);
            }}
          />
          <Button
            variant="outline"
            size="icon-xs"
            type="button"
            onClick={() => adjustScore(team.id, 1)}
            aria-label="Increase score"
          >
            +
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1">
        {isEditing ? (
          <>
            <Button size="xs" type="button" onClick={saveEdit}>
              Save
            </Button>
            <Button
              size="xs"
              variant="ghost"
              type="button"
              onClick={cancelEdit}
            >
              Cancel
            </Button>
          </>
        ) : (
          <>
            {!isCurrent && (
              <Button
                size="xs"
                variant="outline"
                type="button"
                onClick={() => setCurrentTeam(team.id)}
              >
                Set as current
              </Button>
            )}
            <Button
              size="xs"
              variant="ghost"
              type="button"
              onClick={startEdit}
            >
              Edit
            </Button>
            <Button
              size="xs"
              variant="destructive"
              type="button"
              onClick={() => removeTeam(team.id)}
            >
              Remove
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default TeamCard;
