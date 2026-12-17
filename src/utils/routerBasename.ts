/**
 * Vite sets `import.meta.env.BASE_URL` from the build `--base` flag.
 * Course Pages builds with `--base=…/routing/`; local/dev stays `/`.
 */
export function getRouterBasename(): string | undefined {
  const base = import.meta.env.BASE_URL;
  if (!base || base === '/') {
    return undefined;
  }
  return base.replace(/\/$/u, '');
}
