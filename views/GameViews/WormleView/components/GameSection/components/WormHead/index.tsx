"use client";

import { FC, useCallback, useRef, useState } from "react";

const SEGMENT_HEIGHT = 28;

interface WormHeadProps {
  letters: string[];
}

const WormHead: FC<WormHeadProps> = ({ letters }) => {
  const [offsetY, setOffsetY] = useState(0);
  const dragInfo = useRef<{ startY: number; startOffset: number } | null>(null);
  const maxPull = letters.length * SEGMENT_HEIGHT;

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragInfo.current = { startY: e.clientY, startOffset: offsetY };
    },
    [offsetY],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragInfo.current) return;
      const delta = e.clientY - dragInfo.current.startY;
      const next = dragInfo.current.startOffset + delta;
      setOffsetY(Math.max(-maxPull, Math.min(0, next)));
    },
    [maxPull],
  );

  const onPointerUp = useCallback(() => {
    dragInfo.current = null;
  }, []);

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="absolute flex flex-col items-center"
      style={{
        left: "50%",
        top: "15%",
        transform: `translateX(-50%) translateY(${offsetY}px)`,
        cursor: "grab",
        touchAction: "none",
        userSelect: "none",
      }}
    >
      {/* Head */}
      <div
        className="relative flex items-center justify-center"
        style={{
          width: "38px",
          height: "36px",
          background:
            "radial-gradient(ellipse at 40% 35%, #b5e06b 0%, #8cb84b 50%, #6b8a3e 100%)",
          borderRadius: "50% 50% 45% 45%",
          boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
          zIndex: 2,
        }}
      >
        {/* Left eye */}
        <div
          className="absolute"
          style={{
            width: "10px",
            height: "12px",
            top: "6px",
            left: "7px",
            background: "white",
            borderRadius: "50%",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.1)",
          }}
        >
          <div
            className="absolute"
            style={{
              width: "5px",
              height: "5px",
              bottom: "2px",
              right: "2px",
              background: "#1a1a1a",
              borderRadius: "50%",
            }}
          >
            <div
              className="absolute"
              style={{
                width: "2px",
                height: "2px",
                top: 0,
                right: 0,
                background: "white",
                borderRadius: "50%",
              }}
            />
          </div>
        </div>

        {/* Right eye */}
        <div
          className="absolute"
          style={{
            width: "10px",
            height: "12px",
            top: "6px",
            right: "7px",
            background: "white",
            borderRadius: "50%",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.1)",
          }}
        >
          <div
            className="absolute"
            style={{
              width: "5px",
              height: "5px",
              bottom: "2px",
              left: "2px",
              background: "#1a1a1a",
              borderRadius: "50%",
            }}
          >
            <div
              className="absolute"
              style={{
                width: "2px",
                height: "2px",
                top: 0,
                left: 0,
                background: "white",
                borderRadius: "50%",
              }}
            />
          </div>
        </div>

        {/* Mouth */}
        <div
          className="absolute"
          style={{
            width: "8px",
            height: "4px",
            bottom: "7px",
            left: "50%",
            transform: "translateX(-50%)",
            borderBottom: "2px solid #4a6b2a",
            borderRadius: "0 0 50% 50%",
          }}
        />

        {/* Cheek blush left */}
        <div
          className="absolute"
          style={{
            width: "6px",
            height: "4px",
            bottom: "8px",
            left: "4px",
            background: "rgba(200,120,120,0.3)",
            borderRadius: "50%",
          }}
        />

        {/* Cheek blush right */}
        <div
          className="absolute"
          style={{
            width: "6px",
            height: "4px",
            bottom: "8px",
            right: "4px",
            background: "rgba(200,120,120,0.3)",
            borderRadius: "50%",
          }}
        />
      </div>

      {/* Body segments with letters */}
      {letters.map((letter, i) => (
        <div
          key={i}
          className="flex items-center justify-center"
          style={{
            width: "26px",
            height: `${SEGMENT_HEIGHT}px`,
            marginTop: i === 0 ? "-6px" : "2px",
            background:
              "linear-gradient(90deg, #6b8a3e 0%, #8cb84b 30%, #a0d454 50%, #8cb84b 70%, #6b8a3e 100%)",
            borderRadius: "4px",
            boxShadow:
              "0 1px 2px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.15)",
            zIndex: 1,
          }}
        >
          <span
            style={{
              color: "white",
              fontWeight: 700,
              fontSize: "13px",
              lineHeight: 1,
              textShadow: "0 1px 2px rgba(0,0,0,0.4)",
            }}
          >
            {letter}
          </span>
        </div>
      ))}

      {/* Tail tip */}
      <div
        style={{
          width: "16px",
          height: "12px",
          marginTop: "0px",
          background:
            "linear-gradient(90deg, #6b8a3e 0%, #8cb84b 40%, #6b8a3e 100%)",
          borderRadius: "0 0 50% 50%",
          zIndex: 0,
        }}
      />
    </div>
  );
};

export default WormHead;
