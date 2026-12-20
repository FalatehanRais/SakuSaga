import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type SpriteName =
  | "coin"
  | "slime"
  | "chest"
  | "star"
  | "skull"
  | "potion"
  | "heart"
  | "utensils";

interface Sprite {
  palette: Record<string, string>;
  rows: string[];
}

const sprites: Record<SpriteName, Sprite> = {
  coin: {
    palette: { g: "#a86a18", y: "#f2c14e", w: "#fff3cc", d: "#5e3a0d" },
    rows: [
      "...gggg...",
      "..gyyyyg..",
      ".gyyyyyyg.",
      "gyyywwyyyg",
      "gyywwwwyyg",
      "gyywwwwyyg",
      "gyyywwyyyg",
      ".gyyyyyyg.",
      "..gyyyyg..",
      "...gggg...",
    ],
  },
  slime: {
    palette: { d: "#2f6b3a", g: "#6fbf5a", l: "#9fdd7e", w: "#f6e7c9", k: "#1d3b22" },
    rows: [
      "....dddd....",
      "..ddggggdd..",
      ".dggllllggd.",
      "dggllllllggd",
      "dggwggggwggd",
      "dggkggggkggd",
      "dggggggggggd",
      "dggggggggggd",
      ".dggggggggd.",
      "..dddddddd..",
    ],
  },
  chest: {
    palette: { d: "#2a1a10", b: "#8a5a2b", l: "#b57a3d", y: "#e3ad45", w: "#fff3cc" },
    rows: [
      "...dddddd...",
      "..dbbbbbbd..",
      ".dbllllllbd.",
      ".dbbbbbbbbd.",
      ".dbyyyyyybd.",
      ".dbyywwyybd.",
      ".dbbbbbbbbd.",
      "dddddddddddd",
      "dbllllllllbd",
      "dblyyyyyylbd",
      "dbllllllllbd",
      "dddddddddddd",
    ],
  },
  star: {
    palette: { g: "#e3ad45", y: "#f6d070", d: "#8f5f14" },
    rows: [
      "...gg...",
      "...gg...",
      ".gggggg.",
      "gggyyggg",
      ".ggyygg.",
      "..gyyg..",
      ".gg..gg.",
      "g......g",
    ],
  },
  skull: {
    palette: { d: "#170f0a", w: "#eadfc6", s: "#c4b493", k: "#170f0a" },
    rows: [
      "..dddddd..",
      ".dwwwwwwd.",
      "dwwwwwwwwd",
      "dwwkwwkwwd",
      "dwwkwwkwwd",
      "dwwwkkwwwd",
      ".dwwwwwwd.",
      "..dwwwwd..",
      "..dwkwkd..",
      "...dddd...",
    ],
  },
  potion: {
    palette: { d: "#1c130d", w: "#e9dcc1", p: "#cf563e", l: "#f08a72" },
    rows: [
      "...dd...",
      "...dd...",
      "..dwwd..",
      ".dwwwwd.",
      ".dwwwwd.",
      "dwwppwwd",
      "dwpllpwd",
      "dwpllpwd",
      ".dwwwwd.",
      "..dddd..",
    ],
  },
  heart: {
    palette: { d: "#7a2419", r: "#cf563e", l: "#f08a72" },
    rows: [
      ".dd..dd.",
      "drrddrrd",
      "drlrrrrd",
      "drrrrrrd",
      ".drrrrd.",
      "..drrd..",
      "...dd...",
    ],
  },
  utensils: {
    palette: { d: "#7a2419", r: "#cf563e", w: "#f08a72", k: "#1d100c" },
    rows: [
      "....dd....",
      "...ddrdd...",
      "..ddwrrdd..",
      ".ddwwwwrdd.",
      "ddwwwwwwrdd",
      "ddwkwwkwrdd",
      ".ddkkkkrddd.",
      "..ddddrddd..",
      "....rddr....",
      ".....r......",
    ],
  },
};

export function PixelSprite({
  name,
  size = 32,
  className,
  title,
}: {
  name: SpriteName;
  size?: number;
  className?: string;
  title?: string;
}): ReactNode {
  const sprite = sprites[name];
  const width = sprite.rows[0]?.length ?? 1;
  const height = sprite.rows.length;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={size}
      height={Math.round((size * height) / width)}
      className={cn("pixelated shrink-0", className)}
      shapeRendering="crispEdges"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      {sprite.rows.map((row, y) =>
        row.split("").map((char, x) =>
          char === "." ? null : (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={sprite.palette[char] ?? "transparent"}
            />
          ),
        ),
      )}
    </svg>
  );
}
