"use client";

import { useId } from "react";
import type {
  AccessoryId,
  AvatarConfig,
  FaceId,
  HairId,
  OutfitId,
} from "@/lib/avatar/data";

const BODY = "M30 200 C30 160 60 145 100 145 C140 145 170 160 170 200 Z";
const INK = "#0f172a";

function Body({ outfit, accent }: { outfit: OutfitId; accent: string }) {
  switch (outfit) {
    case "labcoat":
      return (
        <g>
          <path d={BODY} fill="#f1f5f9" />
          <path d="M86 147 L100 176 L114 147 Z" fill={accent} />
          <path d="M100 176 L100 200" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="124" y="170" width="16" height="10" rx="2" fill="#e2e8f0" />
        </g>
      );
    case "explorer":
      return (
        <g>
          <path d={BODY} fill="#b8975a" />
          <path d="M60 155 L140 200" stroke="#7c5a2a" strokeWidth="8" />
          <path
            d="M84 147 L100 162 L116 147"
            fill="none"
            stroke="#8a6a35"
            strokeWidth="4"
          />
        </g>
      );
    case "hoodie":
      return (
        <g>
          <ellipse cx="100" cy="150" rx="44" ry="16" fill={INK} />
          <path d={BODY} fill="#1e293b" />
          <path d="M92 160 L92 182" stroke={accent} strokeWidth="3" />
          <path d="M108 160 L108 182" stroke={accent} strokeWidth="3" />
          <rect x="30" y="190" width="140" height="4" fill={accent} />
        </g>
      );
    case "suit":
      return (
        <g>
          <path d={BODY} fill="#1e3a8a" />
          <path d="M86 147 L100 170 L114 147 Z" fill="#ffffff" />
          <path d="M96 158 L104 158 L106 186 L100 194 L94 186 Z" fill={accent} />
        </g>
      );
    case "scholar":
      return (
        <g>
          <path d={BODY} fill="#4c1d95" />
          <path d="M100 147 L100 200" stroke="#fbbf24" strokeWidth="4" />
          <path
            d="M82 147 L100 166 L118 147"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="4"
          />
        </g>
      );
    case "astronaut":
      return (
        <g>
          <path d={BODY} fill="#e2e8f0" />
          <ellipse cx="100" cy="150" rx="30" ry="9" fill="#94a3b8" />
          <circle cx="60" cy="176" r="7" fill={accent} />
        </g>
      );
    default:
      return (
        <g>
          <path d={BODY} fill={accent} />
          <path
            d="M84 147 Q100 164 116 147"
            fill="none"
            stroke={INK}
            strokeOpacity="0.25"
            strokeWidth="3"
          />
        </g>
      );
  }
}

function HairBack({ hair, color }: { hair: HairId; color: string }) {
  if (hair === "long") {
    return (
      <path
        d="M50 96 C44 150 58 166 72 166 L128 166 C142 166 156 150 150 96 Z"
        fill={color}
      />
    );
  }
  if (hair === "bun") return <circle cx="100" cy="36" r="17" fill={color} />;
  return null;
}

const CURLS: [number, number][] = [
  [62, 74],
  [78, 58],
  [100, 52],
  [122, 58],
  [138, 74],
];

function HairFront({ hair, color }: { hair: HairId; color: string }) {
  if (hair === "bald") return null;
  if (hair === "curly") {
    return (
      <g fill={color}>
        {CURLS.map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="17" />
        ))}
      </g>
    );
  }
  return (
    <path
      d="M56 90 C54 52 78 42 100 42 C124 42 146 52 144 90 C136 72 120 66 100 66 C80 66 64 72 56 90 Z"
      fill={color}
    />
  );
}

const LINE = {
  stroke: INK,
  strokeWidth: 3,
  strokeLinecap: "round" as const,
  fill: "none",
};

function Face({ face }: { face: FaceId }) {
  const cheeks = (
    <g fill="#f87171" fillOpacity="0.25">
      <circle cx="72" cy="112" r="7" />
      <circle cx="128" cy="112" r="7" />
    </g>
  );

  switch (face) {
    case "cool":
      return (
        <g>
          <path d="M76 98 L92 98" {...LINE} strokeWidth={5} />
          <path d="M108 98 L124 98" {...LINE} strokeWidth={5} />
          <path d="M88 118 Q100 124 114 113" {...LINE} />
        </g>
      );
    case "wink":
      return (
        <g>
          {cheeks}
          <circle cx="84" cy="98" r="4.5" fill={INK} />
          <path d="M108 98 Q116 91 124 98" {...LINE} />
          <path d="M86 116 Q100 130 114 116" {...LINE} />
        </g>
      );
    case "surprised":
      return (
        <g>
          <circle cx="84" cy="98" r="5.5" fill={INK} />
          <circle cx="116" cy="98" r="5.5" fill={INK} />
          <ellipse cx="100" cy="121" rx="6" ry="8" fill={INK} />
        </g>
      );
    default:
      return (
        <g>
          {cheeks}
          <circle cx="84" cy="98" r="4.5" fill={INK} />
          <circle cx="116" cy="98" r="4.5" fill={INK} />
          <path d="M86 116 Q100 130 114 116" {...LINE} />
        </g>
      );
  }
}

function Accessory({ accessory }: { accessory: AccessoryId }) {
  switch (accessory) {
    case "glasses":
      return (
        <g fill="none" stroke={INK} strokeWidth="3">
          <circle cx="84" cy="98" r="11" fill="#ffffff" fillOpacity="0.25" />
          <circle cx="116" cy="98" r="11" fill="#ffffff" fillOpacity="0.25" />
          <path d="M95 98 L105 98" />
        </g>
      );
    case "goggles":
      return (
        <g>
          <rect x="54" y="80" width="92" height="10" rx="5" fill="#334155" />
          <circle
            cx="84"
            cy="85"
            r="12"
            fill="#67e8f9"
            fillOpacity="0.6"
            stroke={INK}
            strokeWidth="3"
          />
          <circle
            cx="116"
            cy="85"
            r="12"
            fill="#67e8f9"
            fillOpacity="0.6"
            stroke={INK}
            strokeWidth="3"
          />
        </g>
      );
    case "explorerHat":
      return (
        <g>
          <path d="M64 62 C64 30 136 30 136 62 Z" fill="#ca8a04" />
          <ellipse cx="100" cy="62" rx="58" ry="12" fill="#a16207" />
          <rect x="66" y="54" width="68" height="7" fill="#7c2d12" />
        </g>
      );
    case "gradCap":
      return (
        <g>
          <path
            d="M70 60 L70 76 C85 86 115 86 130 76 L130 60 Z"
            fill="#1e293b"
          />
          <path d="M40 52 L100 30 L160 52 L100 74 Z" fill={INK} />
          <path d="M150 55 L150 82" stroke="#fbbf24" strokeWidth="3" />
        </g>
      );
    case "headset":
      return (
        <g>
          <path
            d="M56 96 C52 40 148 40 144 96"
            fill="none"
            stroke="#334155"
            strokeWidth="6"
          />
          <rect x="47" y="88" width="13" height="26" rx="6" fill="#334155" />
          <rect x="140" y="88" width="13" height="26" rx="6" fill="#334155" />
          <path
            d="M54 112 Q58 130 84 130"
            fill="none"
            stroke="#334155"
            strokeWidth="3"
          />
          <circle cx="86" cy="130" r="4" fill="#22d3ee" />
        </g>
      );
    case "crown":
      return (
        <path
          d="M68 58 L76 34 L88 52 L100 28 L112 52 L124 34 L132 58 Z"
          fill="#fbbf24"
          stroke="#b45309"
          strokeWidth="2"
        />
      );
    default:
      return null;
  }
}

export default function AvatarPreview({
  config,
  size = 160,
  className,
}: {
  config: AvatarConfig;
  size?: number;
  className?: string;
}) {
  const clipId = `av${useId().replace(/:/g, "")}`;

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Your TA avatar"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="100" cy="100" r="100" />
        </clipPath>
      </defs>

      <circle cx="100" cy="100" r="100" fill={config.accent} fillOpacity="0.22" />

      <g clipPath={`url(#${clipId})`}>
        <Body outfit={config.outfit} accent={config.accent} />
        <HairBack hair={config.hair} color={config.hairColor} />
        <rect x="88" y="125" width="24" height="26" rx="8" fill={config.skin} />
        <circle cx="56" cy="98" r="8" fill={config.skin} />
        <circle cx="144" cy="98" r="8" fill={config.skin} />
        <ellipse cx="100" cy="95" rx="44" ry="48" fill={config.skin} />
        <Face face={config.face} />
        <HairFront hair={config.hair} color={config.hairColor} />
        <Accessory accessory={config.accessory} />
      </g>

      <circle
        cx="100"
        cy="100"
        r="98"
        fill="none"
        stroke={config.accent}
        strokeWidth="4"
      />
    </svg>
  );
}
