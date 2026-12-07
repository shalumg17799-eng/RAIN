/**
 * MapLibre, configured once for this app. Import it from here, not from
 * 'maplibre-gl'.
 *
 * MapLibre 6 runs its tile parsing in a separate worker file and looks for it
 * next to its own module. Under Vite that address does not exist (the library
 * is pre-bundled in dev and folded into a chunk in production), so the map
 * would stay blank with "Worker failed to load". `?worker&url` has Vite build
 * the worker and hand back its real URL.
 */
import * as maplibregl from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

maplibregl.setWorkerUrl(workerUrl);

export default maplibregl;
