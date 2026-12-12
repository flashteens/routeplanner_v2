export const BASE_PATH = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
export const withBase = (subpath = '/') => `${BASE_PATH}${subpath.startsWith('/') ? subpath : '/' + subpath}`;
