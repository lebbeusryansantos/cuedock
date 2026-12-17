import { SoundboardApp } from "@/components/SoundboardApp";
import soundsData from "@/data/sounds.json";
import type { EventConfig } from "@/types/audio";

const config = soundsData as EventConfig;

export default function HomePage() {
  return <SoundboardApp config={config} />;
}
