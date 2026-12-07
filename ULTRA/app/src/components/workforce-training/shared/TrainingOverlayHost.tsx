import CoursePlayer from '@/components/workforce-training/course/CoursePlayer';
import LmsMock from '@/components/workforce-training/lms/LmsMock';
import PhoneStage from '@/components/workforce-training/technician/PhoneStage';
import { useOverlay, closeOverlay } from './overlayStore';

/**
 * The one component behind a workforce-training persona's `overlayComponent`
 * slot.
 *
 * The workspace mounts it when the overlay event fires and hands it `onClose`.
 * Which overlay it shows comes from `overlayStore`: the course player, the
 * Corven Learning mock, or the phone stage. Closing clears the store as well as
 * the workspace's own flag, so the next `openOverlay()` starts clean.
 */
export default function TrainingOverlayHost({ onClose }: { onClose: () => void }) {
  const overlay = useOverlay();
  if (!overlay) return null;

  const close = () => {
    closeOverlay();
    onClose?.();
  };

  switch (overlay.kind) {
    case 'course':
      return <CoursePlayer mode={overlay.mode ?? 'learner'} onClose={close} />;
    case 'lms':
      // Keyed so that asking for a different page reopens on it.
      return <LmsMock key={overlay.page ?? 'home'} page={overlay.page ?? 'home'} onClose={close} />;
    case 'phone':
      return <PhoneStage onClose={close} />;
    default:
      return null;
  }
}
