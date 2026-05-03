'use client';

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export interface WormHole {
  id: number;
  name: string;
  word: string;
  description?: string;
  image?: string;
}

const useWormHoles = () => {
  const { game, room } = useParams();
  const { data: wormsHoles = [], isLoading, error } = useQuery<WormHole[]>({
    queryKey: ["wormsHoles", game, room],
    queryFn: () => [{
      id: 1,
      name: "Worm 1",
      word: "HELLO",
      description: "Worm 1 description",
      image: "https://via.placeholder.com/150",
    }, {
      id: 2,
      name: "Worm 2",
      word: "CAT",
    }]
      // getWorm kHoles(game, room),
  });
  return { wormsHoles, isLoading, error };
};

export default useWormHoles;