/**
 * CameraWall — the fixed-camera estate, as a grid.
 *
 * The wall owns two things the tiles deliberately do not:
 *
 *  • **Which single tile is previewing.** Six 1080-line feeds decoding at once
 *    is the one thing that will visibly stall this page, so exactly one preview
 *    is granted at a time and the grant lives here. A tile asks; it never
 *    decides.
 *
 *  • **The join back to the site fixture.** Cameras carry a `zoneId`, not a
 *    headcount, and the breach count beside a feed is derived from the same
 *    `flaggedJobs` the map pins and the table lists. Nothing on this tab is a
 *    second authoring of a number that already exists — if the fixture changes,
 *    the wall moves with it.
 */
import { useCallback, useMemo, useState } from 'react';
import { VideoOff } from 'lucide-react';
import useAsyncData from '@/hooks/useAsyncData';
import { getCameras, getSiteData } from '@/data/aramco/hse-gm';
import IllustrativeDataChip, { ProvenanceLine } from '@/components/common/IllustrativeDataChip';
import CameraTile from './CameraTile';
import type { Camera, SiteZone } from './CameraTile';
import CameraViewer from './CameraViewer';

type CameraFeed = Awaited<ReturnType<typeof getCameras>>;
type SiteData = Awaited<ReturnType<typeof getSiteData>>;

export interface CameraWallProps {
  camerasGetter?: typeof getCameras;
  siteGetter?: typeof getSiteData;
  /** A deep-linked camera to open once the fixture lands (`?camera=…`). */
  initialCameraId?: string | null;
  /** Changes on every navigation here, so a repeat deep link opens again. */
  deepLinkNonce?: string | null;
}

export default function CameraWall({
  camerasGetter = getCameras, siteGetter = getSiteData, initialCameraId = null,
  deepLinkNonce = null,
}: CameraWallProps) {
  const feed = useAsyncData(camerasGetter) as CameraFeed | null;
  const site = useAsyncData(siteGetter) as SiteData | null;

  const [previewId, setPreviewId] = useState<string | null>(null);
  const [openCamera, setOpenCamera] = useState<Camera | null>(null);
  // A deep link (`?camera=CAM-U3-CK-04`, how the critical safety alert arrives
  // here) opens that feed as soon as the fixture lands. Derived during render
  // rather than fired from an effect, so there is no frame where the wall is up
  // and the requested camera is not; "spent" is what stops it reopening the
  // moment she closes it.
  const [deepLinkSpent, setDeepLinkSpent] = useState(false);

  // A fresh navigation un-spends it. `deepLinkSpent` is what stops the feed
  // reopening the instant she closes it — but it also made a *repeat* trip here
  // do nothing, so clicking the alert's "View Live Camera" a second time was a
  // dead button. The nonce changes per navigation, not per render, so the two
  // behaviours no longer have to be the same flag.
  // A render-phase adjustment rather than an effect, so the requested feed is
  // already showing on the commit that follows the navigation — an effect would
  // paint the bare wall for a frame first, which reads as the click having
  // missed.
  const [lastNonce, setLastNonce] = useState(deepLinkNonce);
  if (deepLinkNonce !== lastNonce) {
    setLastNonce(deepLinkNonce);
    setDeepLinkSpent(false);
    setOpenCamera(null);
  }

  const zonesById = useMemo(() => {
    const out: Record<string, SiteZone> = {};
    site?.zones?.forEach((z) => { out[z.id] = z; });
    return out;
  }, [site]);

  // Zone id → how many flagged jobs are running in it, so a camera pointed at
  // Z2 says so without the count being written down twice.
  const breachesByZone = useMemo(() => {
    const out: Record<string, number> = {};
    site?.flaggedJobs?.forEach((j) => { out[j.zoneId] = (out[j.zoneId] ?? 0) + 1; });
    return out;
  }, [site]);

  // Closing the viewer must also drop the preview grant: the pointer is very
  // often no longer over the tile it was opened from, and that tile would
  // otherwise keep decoding behind a closed dialog.
  const closeViewer = useCallback(() => {
    setDeepLinkSpent(true); setOpenCamera(null); setPreviewId(null);
  }, []);

  // Opening a feed stops the wall's preview, so the dialog is the only video
  // on the page — and therefore the only one that can ever be unmuted.
  const openViewer = useCallback((camera: Camera) => {
    setDeepLinkSpent(true); setPreviewId(null); setOpenCamera(camera);
  }, []);

  if (!feed) return null;

  const cameras = feed.cameras ?? [];
  const online = cameras.filter((c) => c.status === 'online').length;

  // What the viewer shows: whatever she opened, or — until she has opened or
  // closed anything — whatever the deep link asked for.
  const shownCamera = openCamera
    ?? (!deepLinkSpent && initialCameraId
      ? cameras.find((c) => c.id === initialCameraId) ?? null
      : null);

  if (!cameras.length) {
    return (
      <div className="rounded-2xl border border-border-subtle bg-surface p-10 flex flex-col items-center gap-2 text-center">
        <VideoOff className="w-6 h-6 text-text-subtle" />
        <p className="text-[12.5px] font-semibold text-text">No cameras are configured for this site</p>
        <p className="text-[11px] text-text-subtle">Feeds appear here once the site&apos;s camera estate is connected.</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <h3 className="text-[13px] font-bold text-text tracking-tight">Live Cameras</h3>
            <p className="text-[11px] text-text-subtle mt-0.5">
              {online} of {cameras.length} feeds online · two gates, three process units and the muster point
            </p>
          </div>
          <IllustrativeDataChip note="Illustrative footage. Not a real Aramco site or camera estate." />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
          {cameras.map((camera) => (
            <CameraTile
              key={camera.id}
              camera={camera}
              zone={camera.zoneId ? zonesById[camera.zoneId] : null}
              breaches={camera.zoneId ? (breachesByZone[camera.zoneId] ?? 0) : 0}
              previewing={previewId === camera.id && !shownCamera}
              onPreview={setPreviewId}
              onOpen={openViewer}
            />
          ))}
        </div>

        <p className="text-[11px] text-text-subtle leading-snug mt-3.5">
          Hover a camera for a silent preview, or select one to open it with sound, a timeline and full screen.
          Previews never play audio, and only one feed streams at a time.
        </p>

        <ProvenanceLine
          className="mt-2"
          source="Fixed CCTV estate at the gates, process units and muster point (vendor-agnostic)"
          freshness={feed.freshness}
        />
      </div>

      <CameraViewer
        camera={shownCamera}
        zone={shownCamera?.zoneId ? zonesById[shownCamera.zoneId] : null}
        breaches={shownCamera?.zoneId ? (breachesByZone[shownCamera.zoneId] ?? 0) : 0}
        onClose={closeViewer}
      />
    </>
  );
}
