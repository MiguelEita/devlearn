"use client";

import { useState } from "react";
import {
  Code2,
  Cpu,
  Flame,
  FlaskConical,
  Rocket,
  Shield,
  Terminal,
  Trophy,
} from "lucide-react";
import { getAvatarColorPreset } from "@/lib/avatar-presets";
import { AVATAR_FRAME_STYLES } from "@/lib/shop-catalog";

interface UserAvatarProps {
  name?: string | null;
  username?: string;
  avatarUrl?: string | null;
  avatarColor?: string | null;
  avatarIcon?: string | null;
  avatarFrame?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_CLASSES = {
  xs: { box: "h-6 w-6 rounded-full", icon: "h-3 w-3" },
  sm: { box: "h-8 w-8 rounded-full", icon: "h-4 w-4" },
  md: { box: "h-10 w-10 rounded-full", icon: "h-5 w-5" },
  lg: { box: "h-14 w-14 rounded-xl", icon: "h-7 w-7" },
  xl: { box: "h-20 w-20 rounded-2xl", icon: "h-10 w-10" },
};

function AvatarGlyph({ icon, className }: { icon?: string | null; className: string }) {
  switch (icon) {
    case "rocket":
      return <Rocket className={className} />;
    case "terminal":
      return <Terminal className={className} />;
    case "cpu":
      return <Cpu className={className} />;
    case "flame":
      return <Flame className={className} />;
    case "sparkles":
      return <FlaskConical className={className} />;
    case "trophy":
      return <Trophy className={className} />;
    case "shield":
      return <Shield className={className} />;
    default:
      return <Code2 className={className} />;
  }
}

export function UserAvatar({
  name,
  username,
  avatarUrl,
  avatarColor,
  avatarIcon,
  avatarFrame,
  size = "md",
  className = "",
}: UserAvatarProps) {
  const preset = getAvatarColorPreset(avatarColor);
  const frameClass = avatarFrame ? AVATAR_FRAME_STYLES[avatarFrame] : null;
  const ringClass = frameClass ?? `ring-1 ${preset.ring}`;
  const dims = SIZE_CLASSES[size];
  const altLabel = name || username || "Dev";
  const trimmedUrl = avatarUrl?.trim() ?? "";

  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const isValidSrc =
    /^https?:\/\//i.test(trimmedUrl) ||
    /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(trimmedUrl);
  const canShowImage = Boolean(trimmedUrl) && isValidSrc && failedUrl !== trimmedUrl;

  if (canShowImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={trimmedUrl}
        alt={altLabel}
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(trimmedUrl)}
        className={`${dims.box} shrink-0 object-cover ${ringClass} ${className}`}
      />
    );
  }

  return (
    <div
      className={`${dims.box} flex shrink-0 items-center justify-center ${preset.bg} text-[#100F0E] ${ringClass} ${className}`}
      title={altLabel}
    >
      <AvatarGlyph icon={avatarIcon} className={`${dims.icon} stroke-[2.2]`} />
    </div>
  );
}
