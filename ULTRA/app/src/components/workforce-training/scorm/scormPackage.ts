import playerHtml from '@/../scorm-player/index.html?raw';
import playerJs from '@/../scorm-player/player.js?raw';
import playerCss from '@/../scorm-player/player.css?raw';
import type { CourseDefinition, CourseStep } from '@/data/corven/_shared/courses/types';
import type { ScormPackage } from '@/data/corven/_shared/training';
import { zipStore, type ZipEntry } from './zip';

/**
 * The SCORM 1.2 package for a course, built in the browser from the course
 * data.
 *
 * Until this existed the demo said "published as a standard SCORM package" and
 * showed a file name. Now the file is real: the same 15 slides, the same
 * knowledge check and the same pass mark, packaged with a small player that
 * reports status, score, time and resume data through the SCORM 1.2 API. Any
 * SCORM 1.2 LMS can import it.
 *
 * Built from the data, not shipped as a static zip, for the same reason the
 * renderers share one `CourseDefinition`: change a slide and the package
 * changes with it.
 *
 * What it does not carry: the narration audio (the demo voices slides through
 * a server-side text-to-speech call, so the package carries the script as a
 * transcript instead) and the unit schematic drawing (its isolation points are
 * buttons).
 */

/** A lesson as the course lists it; only the title is packaged. */
export interface ScormLesson {
  title: string;
}

/** A knowledge-check question as the course defines it. */
export interface ScormQuestion {
  q: string;
  options: ReadonlyArray<string>;
  answer: number;
  why: string;
}

/** What the packaged player reads as `window.COURSE`. */
export interface ScormPayload {
  id: string;
  title: string;
  version: string;
  sopRevision: string;
  minutes: number;
  passMark: { correct: number; of: number };
  gaugeStartPsi: number;
  lessons: string[];
  check: Array<{ q: string; options: string[]; answer: number; why: string }>;
  slides: Array<{
    id: string;
    lesson: number;
    kind: string;
    heading: string;
    body?: string[];
    callout?: string;
    steps?: CourseStep[];
    hotspots?: Array<{ n: number; label: string; detail: string }>;
    questionIndex?: number;
    revision?: string;
    narration: string;
    source: { doc: string; ref: string };
  }>;
}

/** The fields of a package record the zip needs. */
export type ScormPackageInfo = Pick<ScormPackage, 'file' | 'title' | 'version'>;

const xml = (s: unknown): string =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * What the packaged player reads as `window.COURSE`: the course, minus what
 * only the demo uses (the scripted "ask about this slide" answers and the
 * reviewer's flags).
 */
export function scormCourse(
  course: CourseDefinition,
  lessons: ReadonlyArray<ScormLesson>,
  check: ReadonlyArray<ScormQuestion>,
  gaugeStartPsi: number,
): ScormPayload {
  return {
    id: course.id,
    title: course.title,
    version: course.version,
    sopRevision: course.sopRevision,
    minutes: course.minutes,
    passMark: { correct: course.passMark.correct, of: course.passMark.of },
    gaugeStartPsi,
    lessons: lessons.map((l) => l.title),
    check: check.map((q) => ({ q: q.q, options: [...q.options], answer: q.answer, why: q.why })),
    slides: course.slides.map((s) => ({
      id: s.id,
      lesson: s.lesson,
      kind: s.kind,
      heading: s.heading,
      ...(s.body ? { body: s.body } : {}),
      ...(s.callout ? { callout: s.callout } : {}),
      ...(s.steps ? { steps: s.steps } : {}),
      ...(s.hotspots ? { hotspots: s.hotspots.map(({ n, label, detail }) => ({ n, label, detail })) } : {}),
      ...(s.questionIndex !== undefined ? { questionIndex: s.questionIndex } : {}),
      ...(s.revision ? { revision: s.revision } : {}),
      narration: s.narration,
      source: s.source,
    })),
  };
}

/** The files the package holds, imsmanifest.xml first. */
export function scormFiles(pkg: ScormPackageInfo, payload: ScormPayload): ZipEntry[] {
  const content = ['index.html', 'course.js', 'player.js', 'player.css'];
  const id = pkg.file.replace(/\.zip$/, '');
  // The mastery score is the pass mark as a percentage: every question, here.
  const mastery = Math.round((payload.passMark.correct / payload.passMark.of) * 100);
  const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${xml(id)}" version="${xml(pkg.version)}"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="org-1">
    <organization identifier="org-1">
      <title>${xml(pkg.title)}</title>
      <item identifier="item-1" identifierref="sco-1" isvisible="true">
        <title>${xml(pkg.title)}</title>
        <adlcp:masteryscore>${mastery}</adlcp:masteryscore>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="sco-1" type="webcontent" adlcp:scormtype="sco" href="index.html">
${content.map((f) => `      <file href="${f}"/>`).join('\n')}
    </resource>
  </resources>
</manifest>
`;
  return [
    { path: 'imsmanifest.xml', data: manifest },
    { path: 'index.html', data: playerHtml.replace('__TITLE__', xml(pkg.title)) },
    // The course is a script rather than JSON so the player never has to fetch
    // it: some LMS players serve content from origins that refuse a fetch.
    { path: 'course.js', data: `window.COURSE = ${JSON.stringify(payload, null, 1)};\n` },
    { path: 'player.js', data: playerJs },
    { path: 'player.css', data: playerCss },
  ];
}

/** The zip, ready to import. */
export function buildScormPackage(pkg: ScormPackageInfo, payload: ScormPayload, when?: Date): Uint8Array {
  return zipStore(scormFiles(pkg, payload), when);
}

/** Build the package and hand it to the browser as a download. */
export function downloadScormPackage(pkg: ScormPackageInfo, payload: ScormPayload): void {
  const bytes = buildScormPackage(pkg, payload);
  const blob = new Blob([bytes.slice().buffer], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = pkg.file;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
