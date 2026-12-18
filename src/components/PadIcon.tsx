"use client";

import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clapperboard,
  Drum,
  Flame,
  Frown,
  Gift,
  Laugh,
  Megaphone,
  Music,
  PartyPopper,
  Siren,
  Snowflake,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Volume2,
  XCircle,
  Zap,
  type LucideProps,
} from "lucide-react";
import type { ComponentType } from "react";

const ICON_MAP: Record<string, ComponentType<LucideProps>> = {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clapperboard,
  Drum,
  Flame,
  Frown,
  Gift,
  Laugh,
  Megaphone,
  Music,
  PartyPopper,
  Siren,
  Snowflake,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Volume2,
  XCircle,
  Zap,
};

interface PadIconProps extends LucideProps {
  name?: string;
}

export function PadIcon({ name, ...props }: PadIconProps) {
  const Icon = (name && ICON_MAP[name]) || Volume2;
  return <Icon {...props} />;
}
