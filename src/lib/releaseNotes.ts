import { compareVersions, isSemver } from './version';

/** Notes de version embarquées dans l'application : un fichier `release-notes/X.Y.Z.md` par version. */
const files = import.meta.glob('../../release-notes/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export interface ReleaseNote {
  version: string;
  body: string;
}

export const RELEASE_NOTES: ReleaseNote[] = Object.entries(files)
  .map(([path, body]) => ({ version: (path.split('/').pop() ?? '').replace(/\.md$/, ''), body }))
  .filter((n) => isSemver(n.version))
  .sort((a, b) => compareVersions(b.version, a.version));
