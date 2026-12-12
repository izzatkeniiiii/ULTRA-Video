import React from "react";
import { Composition } from "remotion";
import { SimpleVideo } from "./SimpleVideo";
import { TownHall } from "./townhall/TownHall";
import { finalShots, UltraFinal } from "./final/UltraFinal";
import { shots, TownHallApple } from "./apple/TownHallApple";
import { scenes } from "./townhall/content";

export const Root: React.FC = () => {
  const fps = 30;
  const townHallSeconds = scenes.reduce((sum, s) => sum + s.seconds, 0);
  return (
    <>
      <Composition
        id="UltraFinal"
        component={UltraFinal}
        durationInFrames={finalShots.reduce((sum, s) => sum + s.seconds, 0) * fps}
        fps={fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="TownHallApple"
        component={TownHallApple}
        durationInFrames={shots.reduce((sum, s) => sum + s.seconds, 0) * fps}
        fps={fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="SimpleVideo"
        component={SimpleVideo}
        durationInFrames={5 * fps}
        fps={fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="TownHall"
        component={TownHall}
        durationInFrames={townHallSeconds * fps}
        fps={fps}
        width={1920}
        height={1080}
      />
    </>
  );
};
