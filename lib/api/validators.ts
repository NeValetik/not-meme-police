import "server-only";
import type { Difficulty } from "@/views/GameViews/AliasView/components/GameSection/consts";

export type ValidationOk<T> = { ok: true; value: T };
export type ValidationErr = { ok: false; errors: string[] };
export type ValidationResult<T> = ValidationOk<T> | ValidationErr;

const VALID_DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard", "expert"];

export interface CreateTeamInput {
  name: string;
  players: string[];
  score: number;
}

export interface UpdateTeamInput {
  name?: string;
  players?: string[];
  score?: number;
}

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((v) => typeof v === "string");

export const validateCreateTeam = (
  input: unknown
): ValidationResult<CreateTeamInput> => {
  const errors: string[] = [];
  const obj = (input ?? {}) as Record<string, unknown>;

  if (typeof obj.name !== "string" || obj.name.trim().length === 0) {
    errors.push("name is required and must be a non-empty string");
  }
  if (obj.players != null && !isStringArray(obj.players)) {
    errors.push("players must be an array of strings");
  }
  if (obj.score != null && typeof obj.score !== "number") {
    errors.push("score must be a number");
  }

  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name: (obj.name as string).trim(),
      players: (obj.players as string[] | undefined) ?? [],
      score: typeof obj.score === "number" ? obj.score : 0,
    },
  };
};

export const validateUpdateTeam = (
  input: unknown
): ValidationResult<UpdateTeamInput> => {
  const errors: string[] = [];
  const obj = (input ?? {}) as Record<string, unknown>;
  const out: UpdateTeamInput = {};

  if (obj.name != null) {
    if (typeof obj.name !== "string" || obj.name.trim().length === 0) {
      errors.push("name must be a non-empty string");
    } else {
      out.name = obj.name.trim();
    }
  }
  if (obj.players != null) {
    if (!isStringArray(obj.players)) {
      errors.push("players must be an array of strings");
    } else {
      out.players = obj.players;
    }
  }
  if (obj.score != null) {
    if (typeof obj.score !== "number") {
      errors.push("score must be a number");
    } else {
      out.score = obj.score;
    }
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: out };
};

export interface CreateWordPackInput {
  name: string;
  difficulty: Difficulty;
  words: string[];
  id?: string;
}

export interface UpdateWordPackInput {
  name?: string;
  difficulty?: Difficulty;
  words?: string[];
}

export const validateCreateWordPack = (
  input: unknown
): ValidationResult<CreateWordPackInput> => {
  const errors: string[] = [];
  const obj = (input ?? {}) as Record<string, unknown>;

  if (typeof obj.name !== "string" || obj.name.trim().length === 0) {
    errors.push("name is required and must be a non-empty string");
  }
  if (
    typeof obj.difficulty !== "string" ||
    !(VALID_DIFFICULTIES as string[]).includes(obj.difficulty)
  ) {
    errors.push(
      `difficulty must be one of ${VALID_DIFFICULTIES.join(", ")}`
    );
  }
  if (!isStringArray(obj.words) || obj.words.length === 0) {
    errors.push("words must be a non-empty array of strings");
  }
  if (obj.id != null && typeof obj.id !== "string") {
    errors.push("id must be a string when provided");
  }

  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name: (obj.name as string).trim(),
      difficulty: obj.difficulty as Difficulty,
      words: obj.words as string[],
      id: typeof obj.id === "string" ? obj.id : undefined,
    },
  };
};

export const validateUpdateWordPack = (
  input: unknown
): ValidationResult<UpdateWordPackInput> => {
  const errors: string[] = [];
  const obj = (input ?? {}) as Record<string, unknown>;
  const out: UpdateWordPackInput = {};

  if (obj.name != null) {
    if (typeof obj.name !== "string" || obj.name.trim().length === 0) {
      errors.push("name must be a non-empty string");
    } else {
      out.name = obj.name.trim();
    }
  }
  if (obj.difficulty != null) {
    if (
      typeof obj.difficulty !== "string" ||
      !(VALID_DIFFICULTIES as string[]).includes(obj.difficulty)
    ) {
      errors.push(`difficulty must be one of ${VALID_DIFFICULTIES.join(", ")}`);
    } else {
      out.difficulty = obj.difficulty as Difficulty;
    }
  }
  if (obj.words != null) {
    if (!isStringArray(obj.words) || obj.words.length === 0) {
      errors.push("words must be a non-empty array of strings");
    } else {
      out.words = obj.words;
    }
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: out };
};

export interface CreateRoomInput {
  game: string;
  name?: string;
  id?: string;
}

export const validateCreateRoom = (
  input: unknown
): ValidationResult<CreateRoomInput> => {
  const errors: string[] = [];
  const obj = (input ?? {}) as Record<string, unknown>;

  if (typeof obj.game !== "string" || obj.game.trim().length === 0) {
    errors.push("game is required and must be a non-empty string");
  }
  if (obj.name != null && typeof obj.name !== "string") {
    errors.push("name must be a string when provided");
  }
  if (obj.id != null && typeof obj.id !== "string") {
    errors.push("id must be a string when provided");
  }

  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      game: (obj.game as string).trim().toLowerCase(),
      name: typeof obj.name === "string" ? obj.name.trim() : undefined,
      id: typeof obj.id === "string" ? obj.id : undefined,
    },
  };
};

export const safeJson = async (
  request: Request
): Promise<Record<string, unknown> | null> => {
  try {
    const text = await request.text();
    if (!text) return {};
    return JSON.parse(text);
  } catch {
    return null;
  }
};
