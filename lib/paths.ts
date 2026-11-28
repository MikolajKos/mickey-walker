// Trzy ścieżki bloga. Ta sama technika co w locales.ts.

export const pathIds = ["experience", "expand", "express"] as const;

export type PathId = (typeof pathIds)[number];

export function isPathId(value: string): value is PathId {
  return (pathIds as readonly string[]).includes(value);
}
