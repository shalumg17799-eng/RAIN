import { MODULE_LESSONS } from '@/data/corven/_shared/constants';
import type { CourseSlide } from '@/data/corven/_shared/courses/types';
import { revealStyle, type SlideContext, type SlideProps } from './courseStage';
import SlideStepLine from './SlideStepLine';
import { GaugeSlide, HotspotSlide, OrderingSlide } from './InteractiveSlides';
import { QuizSlide, ResultSlide } from './QuizSlides';

interface SlideViewProps extends SlideContext {
  slide: CourseSlide;
}

/**
 * One renderer per slide kind. Each takes the slide as data and draws it on the
 * fixed 1280 x 720 stage, so the same definition that feeds the inline module
 * and the phone also feeds the CBT.
 *
 * What an authoring tool gives you is all here: on-screen text in short lines,
 * steps revealed in sequence, a gauge that falls to zero, hotspots, an ordering
 * exercise and one-question-per-slide quizzes with immediate feedback. Motion
 * is CSS, and the stylesheet switches it off under reduced-motion.
 */
export default function SlideView({ slide, course, index, onGo, onSubmit, onClose, embedded, review = false }: SlideViewProps) {
  const dark = slide.kind === 'title';
  const lessonTitle = slide.lesson > 0 ? MODULE_LESSONS[slide.lesson - 1].title : null;
  return (
    <div className={`cv-slide${dark ? ' dark' : ''}`}>
      <div className="cv-eyebrow">
        <span>{lessonTitle ? `Lesson ${slide.lesson} · ${lessonTitle}` : course.title}</span>
        {slide.revision && <span className="cv-rev">{slide.kind === 'quiz' ? `Updated in rev ${slide.revision}` : `New in rev ${slide.revision}`}</span>}
      </div>
      {dark && <div className="cv-title-bar" />}
      {slide.kind !== 'quiz' && <h2>{slide.heading}</h2>}
      <div className="cv-body">
        <Body slide={slide} index={index} course={course} onGo={onGo} onSubmit={onSubmit} onClose={onClose} embedded={embedded} review={review} />
      </div>
      <div className="cv-foot">
        <span>
          Source: <b>{slide.source.doc}</b>, {slide.source.ref}
        </span>
        <span>
          {course.title} · version {course.version}
        </span>
      </div>
    </div>
  );
}

function Body({ slide, ...rest }: SlideViewProps) {
  switch (slide.kind) {
    case 'title':
      return (
        <div className="cv-title-meta cv-reveal">
          {(slide.body ?? []).map((line, i) => (
            <span key={line} style={revealStyle(i)}>
              {line}
            </span>
          ))}
        </div>
      );
    case 'objectives':
    case 'summary':
      return (
        <ol className="cv-bullets cards cv-reveal">
          {(slide.body ?? []).map((line, i) => (
            <li key={line} style={revealStyle(i)}>
              <span className="num">{i + 1}</span>
              {line}
            </li>
          ))}
        </ol>
      );
    case 'content':
      return (
        <>
          <ul className="cv-bullets cv-reveal">
            {(slide.body ?? []).map((line, i) => (
              <li key={line} style={revealStyle(i)}>
                <span className="dot" />
                {line}
              </li>
            ))}
          </ul>
          {slide.callout && <p className="cv-callout">{slide.callout}</p>}
        </>
      );
    case 'sequence':
      return <SequenceSlide slide={slide} />;
    case 'hotspot':
      return <HotspotSlide slide={slide} />;
    case 'gauge':
      return <GaugeSlide slide={slide} />;
    case 'ordering':
      return <OrderingSlide slide={slide} />;
    case 'quiz':
      return <QuizSlide slide={slide} review={rest.review} />;
    case 'result':
      return <ResultSlide {...rest} />;
    default:
      return null;
  }
}

/** Steps revealed in order: the near-miss as it happened, or the full lockout. */
function SequenceSlide({ slide }: SlideProps) {
  const dense = (slide.steps?.length ?? 0) > 5;
  return (
    <>
      {slide.body?.[0] && (
        <p className="cv-intro">{slide.body[0]}</p>
      )}
      <ol className={`cv-steps cv-reveal${dense ? ' dense' : ''}`}>
        {(slide.steps ?? []).map((s, i) => (
          <SlideStepLine key={`${s.n ?? ''}${s.text}`} step={s} i={i} />
        ))}
      </ol>
      {slide.callout && <p className="cv-callout">{slide.callout}</p>}
    </>
  );
}
