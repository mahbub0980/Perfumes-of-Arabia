import React from "react";
import { Composition } from "remotion";
import { Commercial } from "./Commercial";
import { FPS, H, TL, W } from "./lib/theme";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="NoformCommercial"
      component={Commercial}
      durationInFrames={TL.duration * FPS}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{ showSafeZone: false }}
    />
    <Composition
      id="NoformCommercialSafeZone"
      component={Commercial}
      durationInFrames={TL.duration * FPS}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{ showSafeZone: true }}
    />
  </>
);
