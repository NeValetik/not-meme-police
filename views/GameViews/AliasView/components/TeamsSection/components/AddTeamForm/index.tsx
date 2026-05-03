"use client";

import { FC, FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import useTeams from "../../../../contexts/useTeamsContext";

const AddTeamForm: FC = () => {
  const { addTeam } = useTeams();
  const [name, setName] = useState("");
  const [playersText, setPlayersText] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const players = playersText
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    addTeam(trimmed, players);
    setName("");
    setPlayersText("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 sm:flex-row sm:items-end"
    >
      <div className="flex flex-col gap-1 sm:flex-1">
        <label className="text-xs text-muted-foreground">Team name</label>
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Red Pandas"
        />
      </div>
      <div className="flex flex-col gap-1 sm:flex-[2]">
        <label className="text-xs text-muted-foreground">
          Players (comma separated)
        </label>
        <Input
          value={playersText}
          onChange={(event) => setPlayersText(event.target.value)}
          placeholder="Alice, Bob, Carol"
        />
      </div>
      <Button type="submit" disabled={!name.trim()}>
        Add team
      </Button>
    </form>
  );
};

export default AddTeamForm;
