/**
 * The app's API client. One instance, chosen by environment:
 *
 *   VITE_ULTRA_API_MODE=recorded (default)  answers from the scripted manifests
 *   VITE_ULTRA_API_MODE=http                calls VITE_ULTRA_API_BASE
 *
 * Import this lazily (`await import('@core/api')`): the recorded adapter pulls
 * in the catalog and every manifest loader, which the main bundle must not
 * carry for demos that never switch modes.
 */
import { createRecordedApi } from './recorded';
import { createHttpApi } from './http';
import type { UltraApi } from './types';

export { API_MODE } from './mode';
export type * from './types';
export { ApiError } from './recorded';

let instance: UltraApi | null = null;
const byBase = new Map<string, UltraApi>();

/**
 * @param base  A client's own backend (`ClientManifest.backend.base`). Present:
 *              that client's HTTP API, one instance per base, regardless of the
 *              global env switch below. Absent: the shared instance every other
 *              client uses — recorded, or the env-configured HTTP backend for
 *              call sites still on the old global switch.
 */
export function getApi(base?: string): UltraApi {
  if (base) {
    let api = byBase.get(base);
    if (!api) {
      api = createHttpApi(base);
      byBase.set(base, api);
    }
    return api;
  }
  if (!instance) {
    const envBase = import.meta.env.VITE_ULTRA_API_BASE as string | undefined;
    instance = import.meta.env.VITE_ULTRA_API_MODE === 'http' && envBase ? createHttpApi(envBase) : createRecordedApi();
  }
  return instance;
}
