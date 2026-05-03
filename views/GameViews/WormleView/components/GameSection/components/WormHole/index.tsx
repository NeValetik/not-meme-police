import { FC, ReactNode } from "react";
import { type WormHole as WormHoleType } from "../WormHolesList/hooks/useWormHoles";

interface WormHoleProps {
  wormHole: WormHoleType;
  children?: ReactNode;
}

export const WormHoleBack: FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none">
      <div
        className="absolute inset-0 rounded-[50%]"
        style={{
          background:
            "radial-gradient(ellipse 100% 100% at 50% 50%, #1a1a1a 0%, #111 40%, #0a0a0a 80%, #000 100%)",
          boxShadow:
            "0 4px 24px 6px rgba(0,0,0,0.7), inset 0 8px 20px -4px rgba(0,0,0,0.5)",
        }}
      />
      <div
        className="absolute inset-0 rounded-[50%]"
        style={{
          background: `linear-gradient(
            180deg,
            rgba(60,60,60,0.9) 0%,
            rgba(40,40,40,0.7) 8%,
            rgba(25,25,25,0.4) 16%,
            transparent 26%
          )`,
        }}
      />
      <div
        className="absolute inset-0 rounded-[50%]"
        style={{
          background: `linear-gradient(
            90deg,
            transparent 0%,
            rgba(50,50,50,0.2) 3%,
            transparent 12%,
            transparent 88%,
            rgba(50,50,50,0.2) 97%,
            transparent 100%
          )`,
        }}
      />
      <div
        className="absolute rounded-[50%]"
        style={{
          top: "22%",
          left: "5%",
          right: "5%",
          bottom: "18%",
          background:
            "radial-gradient(ellipse 100% 100% at 50% 40%, #0d0d0d 0%, #111 50%, #151515 100%)",
        }}
      />
    </div>
  );
};

export const WormHoleFront: FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none">
      <div
        className="absolute inset-0 rounded-[50%]"
        style={{
          background: `linear-gradient(
            0deg,
            rgba(30,30,30,0.98) 0%,
            rgba(25,25,25,0.9) 8%,
            rgba(20,20,20,0.6) 16%,
            rgba(15,15,15,0.3) 24%,
            transparent 36%
          )`,
          clipPath: "inset(45% 0 0 0)",
        }}
      />
      <div
        className="absolute inset-0 rounded-[50%]"
        style={{
          background: `linear-gradient(
            0deg,
            rgba(45,45,45,0.5) 0%,
            rgba(35,35,35,0.25) 4%,
            transparent 10%
          )`,
          clipPath: "inset(50% 0 0 0)",
        }}
      />
    </div>
  );
};

const WormHole: FC<WormHoleProps> = ({ children }) => {
  return (
    <div
      className="relative"
      style={{
        width: "100%",
        aspectRatio: "4 / 1",
        clipPath: "inset(-500% -10% 0% -10%)",
      }}
    >
      <WormHoleBack />

      {children && (
        <div className="absolute inset-0 z-10">
          {children}
        </div>
      )}

      <div className="absolute inset-0 z-20 pointer-events-none">
        <WormHoleFront />
      </div>
    </div>
  );
};

export default WormHole;
