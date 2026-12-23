import type { Difficulty } from "@/lib/schemas/walkthrough";

export const DIFFICULTY_OPTIONS: { value: Difficulty; label: string; dot: string }[] = [
  { value: "beginner", label: "Beginner", dot: "bg-primary" },
  { value: "intermediate", label: "Intermediate", dot: "bg-tertiary-container" },
  { value: "advanced", label: "Advanced", dot: "bg-error" },
];

export function toggleItem<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}
