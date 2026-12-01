/** Compare deux versions « X.Y.Z » (suffixes ignorés). Négatif si a < b. */
export function compareVersions(a: string, b: string): number {
  const parse = (v: string) =>
    v
      .split('-')[0]
      .split('.')
      .map((n) => Number.parseInt(n, 10) || 0);
  const [pa, pb] = [parse(a), parse(b)];
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

export const isSemver = (v: string): boolean => /^\d+\.\d+\.\d+(-[\w.]+)?$/.test(v);
