import "server-only";
import { WORD_PACKS, type Difficulty } from "@/views/GameViews/AliasView/components/GameSection/consts";

export interface Team {
  id: string;
  name: string;
  players: string[];
  score: number;
  createdAt: string;
  updatedAt: string;
}

export interface WordPack {
  id: string;
  name: string;
  difficulty: Difficulty;
  words: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  game: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 11);

const now = () => new Date().toISOString();

interface AliasStore {
  teams: Map<string, Team>;
  wordPacks: Map<string, WordPack>;
  rooms: Map<string, Room>;
}

declare global {
  // eslint-disable-next-line no-var
  var __aliasStore: AliasStore | undefined;
}

const seedWordPacks = (): Map<string, WordPack> => {
  const packs = new Map<string, WordPack>();
  for (const pack of WORD_PACKS) {
    packs.set(pack.id, {
      id: pack.id,
      name: pack.name,
      difficulty: pack.difficulty,
      words: [...pack.words],
      createdAt: now(),
      updatedAt: now(),
    });
  }
  return packs;
};

const seedTeams = (): Map<string, Team> => {
  const teams = new Map<string, Team>();
  const sample: Array<Pick<Team, "name" | "players" | "score">> = [
    { name: "Red Pandas", players: ["Alice", "Bob"], score: 0 },
    { name: "Blue Whales", players: ["Carol", "Dave"], score: 0 },
  ];
  for (const t of sample) {
    const id = createId();
    teams.set(id, {
      id,
      ...t,
      createdAt: now(),
      updatedAt: now(),
    });
  }
  return teams;
};

const init = (): AliasStore => ({
  teams: seedTeams(),
  wordPacks: seedWordPacks(),
  rooms: new Map(),
});

const getStore = (): AliasStore => {
  if (!globalThis.__aliasStore) {
    globalThis.__aliasStore = init();
  }
  const store = globalThis.__aliasStore;
  // HMR-safe: backfill any maps added after the cached store was created.
  if (!store.teams) store.teams = seedTeams();
  if (!store.wordPacks) store.wordPacks = seedWordPacks();
  if (!store.rooms) store.rooms = new Map();
  return store;
};

const sortByCreated = <T extends { createdAt: string }>(rows: T[]) =>
  [...rows].sort((a, b) => a.createdAt.localeCompare(b.createdAt));

export const teamsRepo = {
  list(): Team[] {
    return sortByCreated(Array.from(getStore().teams.values()));
  },
  get(id: string): Team | null {
    return getStore().teams.get(id) ?? null;
  },
  create(input: { name: string; players?: string[]; score?: number }): Team {
    const id = createId();
    const team: Team = {
      id,
      name: input.name.trim(),
      players: (input.players ?? []).map((p) => p.trim()).filter(Boolean),
      score: input.score ?? 0,
      createdAt: now(),
      updatedAt: now(),
    };
    getStore().teams.set(id, team);
    return team;
  },
  update(
    id: string,
    patch: Partial<Pick<Team, "name" | "players" | "score">>
  ): Team | null {
    const existing = getStore().teams.get(id);
    if (!existing) return null;
    const updated: Team = {
      ...existing,
      ...(patch.name != null ? { name: patch.name.trim() } : {}),
      ...(patch.players != null
        ? {
            players: patch.players.map((p) => p.trim()).filter(Boolean),
          }
        : {}),
      ...(patch.score != null ? { score: patch.score } : {}),
      updatedAt: now(),
    };
    getStore().teams.set(id, updated);
    return updated;
  },
  remove(id: string): boolean {
    return getStore().teams.delete(id);
  },
};

export const roomsRepo = {
  list(filter?: { game?: string }): Room[] {
    const all = sortByCreated(Array.from(getStore().rooms.values()));
    return filter?.game ? all.filter((r) => r.game === filter.game) : all;
  },
  get(id: string): Room | null {
    return getStore().rooms.get(id) ?? null;
  },
  create(input: { game: string; name?: string | null; id?: string }): Room {
    const id = input.id ?? createId();
    const room: Room = {
      id,
      game: input.game,
      name: input.name?.trim() || null,
      createdAt: now(),
      updatedAt: now(),
    };
    getStore().rooms.set(id, room);
    return room;
  },
  upsert(input: { id: string; game: string; name?: string | null }): Room {
    const existing = getStore().rooms.get(input.id);
    if (existing) {
      const updated: Room = {
        ...existing,
        name: input.name?.trim() || existing.name,
        updatedAt: now(),
      };
      getStore().rooms.set(input.id, updated);
      return updated;
    }
    return roomsRepo.create({
      id: input.id,
      game: input.game,
      name: input.name,
    });
  },
  remove(id: string): boolean {
    return getStore().rooms.delete(id);
  },
};

export const wordPacksRepo = {
  list(): WordPack[] {
    return sortByCreated(Array.from(getStore().wordPacks.values()));
  },
  get(id: string): WordPack | null {
    return getStore().wordPacks.get(id) ?? null;
  },
  create(input: {
    name: string;
    difficulty: Difficulty;
    words: string[];
    id?: string;
  }): WordPack {
    const id = input.id ?? createId();
    const pack: WordPack = {
      id,
      name: input.name.trim(),
      difficulty: input.difficulty,
      words: input.words.map((w) => w.trim()).filter(Boolean),
      createdAt: now(),
      updatedAt: now(),
    };
    getStore().wordPacks.set(id, pack);
    return pack;
  },
  update(
    id: string,
    patch: Partial<Pick<WordPack, "name" | "difficulty" | "words">>
  ): WordPack | null {
    const existing = getStore().wordPacks.get(id);
    if (!existing) return null;
    const updated: WordPack = {
      ...existing,
      ...(patch.name != null ? { name: patch.name.trim() } : {}),
      ...(patch.difficulty != null ? { difficulty: patch.difficulty } : {}),
      ...(patch.words != null
        ? { words: patch.words.map((w) => w.trim()).filter(Boolean) }
        : {}),
      updatedAt: now(),
    };
    getStore().wordPacks.set(id, updated);
    return updated;
  },
  remove(id: string): boolean {
    return getStore().wordPacks.delete(id);
  },
};
