import { collectPages } from './collect-pages';
import { apiFetch } from './api';

export async function allPages<T extends { id: string }>(path: string, signal?: AbortSignal): Promise<T[]> {
  return collectPages<T>(page => apiFetch(`${path}${path.includes('?') ? '&' : '?'}limit=100&page=${page}`, { signal }));
}
