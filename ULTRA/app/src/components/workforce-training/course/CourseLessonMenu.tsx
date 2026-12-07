import { MODULE_LESSONS } from '@/data/corven/_shared/constants';

interface LessonMenuProps {
  /** The lesson on screen (1-based; 0 is the cover). */
  current: number;
  /** Called with the 1-based lesson picked. */
  onPick: (lesson: number) => void;
}

/** The lesson menu under the player's header. */
export default function CourseLessonMenu({ current, onPick }: LessonMenuProps) {
  return (
    <div className="cv-menu" role="menu" aria-label="Lessons">
      <LessonMenuItems current={current} onPick={onPick} />
    </div>
  );
}

/** The same menu, opened from the control bar when the player is embedded. */
export function CourseLessonPopover({ current, onPick }: LessonMenuProps) {
  return (
    <div className="cv-menu-pop">
      <div className="cv-menu">
        <LessonMenuItems current={current} onPick={onPick} />
      </div>
    </div>
  );
}

function LessonMenuItems({ current, onPick }: LessonMenuProps) {
  return MODULE_LESSONS.map((l, i) => (
    <button key={l.title} type="button" role="menuitem" className={current === i + 1 ? 'on' : ''} onClick={() => onPick(i + 1)}>
      <span className="n">{i + 1}</span>
      <span>{l.title}</span>
      <span className="m">{l.minutes} min</span>
    </button>
  ));
}
