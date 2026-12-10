/**
 * Whether a `?preview=` value names one of a page's snapshots. Holds no fixture
 * itself, so production code may import it (#113).
 */
export function isPreviewName<Name extends string>(
  names: readonly Name[],
  value: unknown
): value is Name {
  return names.some((name) => name === value)
}
