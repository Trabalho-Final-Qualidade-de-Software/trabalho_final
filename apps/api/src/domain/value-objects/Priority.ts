export const PRIORITIES = ["low", "medium", "high"] as const;
export type Priority = (typeof PRIORITIES)[number];

const WEIGHT: Record<Priority, number> = { low: 1, medium: 2, high: 3 };

export function priorityWeight(priority: Priority): number {
  return WEIGHT[priority];
}
