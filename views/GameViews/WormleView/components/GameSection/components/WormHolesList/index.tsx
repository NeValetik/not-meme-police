'use client';

import { FC } from "react";
import WormHole from "../WormHole";
import WormHead from "../WormHead";
import useWormHoles from "./hooks/useWormHoles";

const WormHolesList:FC = () => {
  const { wormsHoles, isLoading, error } = useWormHoles();
  return (
    <div className="flex flex-wrap gap-6">
      {wormsHoles.map((wormHole) => (
        <div key={wormHole.id} className="w-60">
          <WormHole wormHole={wormHole}>
            <WormHead letters={wormHole.word.split("")} />
          </WormHole>
        </div>
      ))}
    </div>
  )
}

export default WormHolesList;