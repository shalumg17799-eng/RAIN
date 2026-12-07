/**
 * The SCORM package has to survive two readers that are not ours: an LMS's
 * import (a well-formed zip with a valid SCORM 1.2 manifest at the root) and
 * an LMS's runtime (the player has to report status, score, time and resume
 * data through the API the LMS puts on a parent window). These tests stand in
 * for both. The import itself still has to be tried in a real LMS.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import playerJs from '@/../scorm-player/player.js?raw';
import { buildScormPackage, scormFiles } from './scormPackage';
import { crc32 } from './zip';
import { PC9_TECH_SCORM } from './pc9Scorm';
import { KNOWLEDGE_CHECK, PASS_MARK } from '@/data/corven/_shared/constants';
import { PC9_LOCKOUT_TECH } from '@/data/corven/_shared/courses/pc9LockoutTech';

const { pkg, payload } = PC9_TECH_SCORM;

/** Reads a stored-only zip back: names and bytes, checking each CRC on the way. */
function unzip(bytes: Uint8Array): Record<string, string> {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const dec = new TextDecoder();
  const out: Record<string, string> = {};
  let at = 0;
  while (v.getUint32(at, true) === 0x04034b50) {
    const crc = v.getUint32(at + 14, true);
    const size = v.getUint32(at + 18, true);
    const nameLen = v.getUint16(at + 26, true);
    const extra = v.getUint16(at + 28, true);
    const name = dec.decode(bytes.subarray(at + 30, at + 30 + nameLen));
    const data = bytes.subarray(at + 30 + nameLen + extra, at + 30 + nameLen + extra + size);
    expect(crc32(data), `CRC of ${name}`).toBe(crc);
    out[name] = dec.decode(data);
    at += 30 + nameLen + extra + size;
  }
  const endAt = bytes.length - 22;
  expect(v.getUint32(endAt, true)).toBe(0x06054b50);
  expect(v.getUint16(endAt + 10, true)).toBe(Object.keys(out).length);
  expect(v.getUint32(endAt + 16, true)).toBe(at); // the central directory starts where the entries end
  return out;
}

describe('the PC-9 SCORM package', () => {
  const files = unzip(buildScormPackage(pkg, payload, new Date(2026, 5, 15, 8, 52)));
  const manifest = files['imsmanifest.xml'];

  it('is a well-formed zip with the manifest at the root', () => {
    expect(Object.keys(files)).toEqual(['imsmanifest.xml', 'index.html', 'course.js', 'player.js', 'player.css']);
  });

  it('declares SCORM 1.2 and one SCO launched from index.html', () => {
    const doc = new DOMParser().parseFromString(manifest, 'application/xml');
    expect(doc.querySelector('parsererror')).toBeNull();
    expect(doc.querySelector('schemaversion')?.textContent).toBe('1.2');
    const res = doc.getElementsByTagName('resource');
    expect(res).toHaveLength(1);
    expect(res[0].getAttribute('adlcp:scormtype')).toBe('sco');
    expect(res[0].getAttribute('href')).toBe('index.html');
    const listed = [...res[0].getElementsByTagName('file')].map((f) => f.getAttribute('href') ?? '');
    for (const f of listed) expect(files[f], f).toBeDefined();
  });

  it('sets the mastery score to the pass mark, every question', () => {
    expect(PASS_MARK.correct).toBe(PASS_MARK.of);
    expect(manifest).toContain('<adlcp:masteryscore>100</adlcp:masteryscore>');
  });

  it('names the package after the LMS record and escapes the title', () => {
    expect(manifest).toContain(`identifier="${pkg.file.replace(/\.zip$/, '')}"`);
    expect(files['index.html']).toContain(`<title>${pkg.title}</title>`);
    const tricky = scormFiles({ ...pkg, title: 'A & B <C>' }, payload);
    expect(tricky[0].data).toContain('<title>A &amp; B &lt;C&gt;</title>');
  });

  it('carries every slide, the knowledge check and no em dashes', () => {
    expect(payload.slides.map((s) => s.id)).toEqual(PC9_LOCKOUT_TECH.slides.map((s) => s.id));
    expect(payload.check).toHaveLength(KNOWLEDGE_CHECK.length);
    expect(files['course.js']).not.toContain('—');
    expect(files['player.js']).not.toContain('—');
  });
});

/**
 * A SCORM 1.2 API that keeps what it is told, the way an LMS would. Enough
 * of the data model to check the player against, not an LMS.
 */
type Lms = ReturnType<typeof mockLms>;

/** The globals the packaged player reads: the course, and the LMS's API. */
type PlayerWindow = Window & { COURSE?: unknown; API?: Lms };

function mockLms(initial: Record<string, string> = {}) {
  const data: Record<string, string> = { 'cmi.core.lesson_status': 'not attempted', 'cmi.core.entry': 'ab-initio', ...initial };
  const calls: string[] = [];
  return {
    data,
    calls,
    LMSInitialize: () => (calls.push('init'), 'true'),
    LMSFinish: () => (calls.push('finish'), 'true'),
    LMSGetValue: (k: string) => data[k] ?? '',
    LMSSetValue: (k: string, v: string) => ((data[k] = v), 'true'),
    LMSCommit: () => (calls.push('commit'), 'true'),
    LMSGetLastError: () => '0',
    LMSGetErrorString: () => '',
    LMSGetDiagnostic: () => '',
  };
}

function launch(api: Lms | null) {
  const w = window as PlayerWindow;
  document.body.innerHTML = '<div id="course"></div>';
  w.COURSE = JSON.parse(JSON.stringify(payload));
  if (api) w.API = api;
  else delete w.API;
  new Function(playerJs)();
}

const button = (label: string) => [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === label);
const next = () => button('Next')?.click();
const heading = () => document.querySelector('h1')?.textContent;
const toSlide = (id: string) => {
  const i = payload.slides.findIndex((s) => s.id === id);
  while (payload.slides.findIndex((s) => s.heading === heading()) < i) next();
};
const pick = (option: string) => button(option)?.click();

describe('the packaged player, against an LMS', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('starts the attempt and reports where the learner is', () => {
    const lms = mockLms();
    launch(lms);
    expect(lms.calls[0]).toBe('init');
    expect(lms.data['cmi.core.lesson_status']).toBe('incomplete');
    expect(lms.data['cmi.core.lesson_location']).toBe('pc9-s01');
    next();
    expect(lms.data['cmi.core.lesson_location']).toBe('pc9-s02');
    expect(JSON.parse(lms.data['cmi.suspend_data'])).toEqual({ slide: 1, answers: [null, null, null] });
  });

  it('reports passed and 100 when every answer is right', () => {
    const lms = mockLms();
    launch(lms);
    toSlide('pc9-s12');
    for (const q of KNOWLEDGE_CHECK) {
      pick(q.options[q.answer]);
      next();
    }
    expect(heading()).toBe('Your result');
    expect(lms.data['cmi.core.score.raw']).toBe('100');
    expect(lms.data['cmi.core.score.max']).toBe('100');
    expect(lms.data['cmi.core.lesson_status']).toBe('passed');
    window.dispatchEvent(new Event('pagehide'));
    expect(lms.calls.at(-1)).toBe('finish');
    expect(lms.data['cmi.core.session_time']).toMatch(/^\d{4}:\d{2}:\d{2}\.\d{2}$/);
    expect(lms.data['cmi.core.exit']).toBe('');
  });

  it('reports the score but stays incomplete on a wrong answer, and offers the retry', () => {
    const lms = mockLms();
    launch(lms);
    toSlide('pc9-s12');
    KNOWLEDGE_CHECK.forEach((q, i) => {
      pick(q.options[i === 0 ? (q.answer + 1) % q.options.length : q.answer]);
      next();
    });
    expect(lms.data['cmi.core.score.raw']).toBe('67');
    expect(lms.data['cmi.core.lesson_status']).toBe('incomplete');
    button('Try the questions again')?.click();
    expect(heading()).toBe('Question 1');
    window.dispatchEvent(new Event('pagehide'));
    expect(lms.data['cmi.core.exit']).toBe('suspend');
  });

  it('resumes on the saved slide with the saved answers', () => {
    const lms = mockLms({
      'cmi.core.lesson_status': 'incomplete',
      'cmi.core.entry': 'resume',
      'cmi.suspend_data': JSON.stringify({ slide: 12, answers: [1, 1, null] }),
    });
    launch(lms);
    expect(heading()).toBe('Question 2');
    expect(document.querySelector('[aria-checked="true"]')?.textContent).toBe(KNOWLEDGE_CHECK[1].options[1]);
  });

  it('plays without an LMS and says nothing is recorded', () => {
    launch(null);
    expect(document.querySelector('.preview')?.textContent).toContain('nothing is recorded');
    next();
    expect(heading()).toBe(payload.slides[1].heading);
  });
});
