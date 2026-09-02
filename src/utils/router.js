/**
 * A tiny path router over the History API. Routes are named, so the rest of the
 * app navigates by name (`navigate('sd-topics', { category: 'caching' })`)
 * rather than by assembling path strings in a dozen places.
 */

export const ROUTES = [
  { name: 'landing', path: '/', public: true },
  { name: 'login', path: '/signin', public: true },

  { name: 'dsa-home', path: '/dsa', section: 'dsa' },
  { name: 'dsa-problems', path: '/dsa/problems', section: 'dsa' },
  { name: 'dsa-problems', path: '/dsa/problems/:slug', section: 'dsa' },
  { name: 'dsa-notes', path: '/dsa/notes', section: 'dsa' },
  { name: 'dsa-notes', path: '/dsa/notes/:slug', section: 'dsa' },

  { name: 'sd-home', path: '/system-design', section: 'sd' },
  { name: 'sd-topics', path: '/system-design/topics', section: 'sd' },
  { name: 'sd-topics', path: '/system-design/topics/:slug', section: 'sd' },
  { name: 'sd-cases', path: '/system-design/cases', section: 'sd' },
  { name: 'sd-notes', path: '/system-design/notes', section: 'sd' },
  { name: 'sd-notes', path: '/system-design/notes/:slug', section: 'sd' },

  { name: 'profile', path: '/profile' }
];

export function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Resolve a slug back to the original name using the list it came from. */
export function findBySlug(slug, names) {
  if (!slug) return null;
  return names.find((name) => slugify(name) === slug) ?? null;
}

const toRegex = (path) =>
  new RegExp(`^${path.replace(/:[^/]+/g, '([^/]+)')}/?$`);

const paramNames = (path) =>
  (path.match(/:[^/]+/g) || []).map((p) => p.slice(1));

/** Parse a pathname into `{ name, params, section }`, falling back to landing. */
export function matchRoute(pathname) {
  for (const route of ROUTES) {
    const match = pathname.match(toRegex(route.path));
    if (!match) continue;
    const names = paramNames(route.path);
    const params = Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(match[i + 1])]));
    return { name: route.name, params, section: route.section ?? null, public: !!route.public };
  }
  return { name: 'landing', params: {}, section: null, public: true };
}

/** Build a pathname from a route name plus params. */
export function buildPath(name, params = {}) {
  // Prefer the parameterised variant when a param was supplied, so
  // `('dsa-notes', { slug: 'graphs' })` reaches /dsa/notes/graphs.
  const candidates = ROUTES.filter((r) => r.name === name);
  const withParams = candidates.find((r) => {
    const names = paramNames(r.path);
    return names.length > 0 && names.every((n) => params[n]);
  });
  const route = withParams || candidates.find((r) => paramNames(r.path).length === 0) || candidates[0];
  if (!route) return '/';

  return route.path.replace(/:([^/]+)/g, (_, key) => encodeURIComponent(params[key]));
}

export function isPublicRoute(name) {
  return ROUTES.some((r) => r.name === name && r.public);
}

export function sectionOf(name) {
  return ROUTES.find((r) => r.name === name)?.section ?? null;
}
