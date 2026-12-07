/*
 * The course player inside the SCORM package.
 *
 * Plain script, no build step and no dependencies, because it runs inside
 * whatever LMS imports the package. It reads the course from course.js
 * (window.COURSE, written from the same course data the demo's own player
 * renders) and talks to the LMS through the SCORM 1.2 runtime API.
 *
 * What it reports, and why each one:
 * - cmi.core.lesson_status: "incomplete" from the first launch, "passed" once
 *   every question is right. Never "failed": the pass mark is every question
 *   with unlimited retries, so a wrong answer is a retry, not a result.
 * - cmi.core.score.raw/min/max: the percentage correct, each time the learner
 *   reaches the result slide with all questions answered.
 * - cmi.core.lesson_location and cmi.suspend_data: the slide and the answers,
 *   so a relaunch resumes where the learner left off.
 * - cmi.core.session_time and cmi.core.exit: on the way out.
 *
 * Without an LMS (opened from disk, or previewed) it still plays, and says
 * that nothing is being recorded.
 */
(function () {
  'use strict';

  var COURSE = window.COURSE;
  var root = document.getElementById('course');
  if (!COURSE || !root) return;

  // ─── SCORM 1.2 API ───────────────────────────────────────────────────────
  function findApi(win) {
    var hops = 0;
    while (win && !win.API && win.parent && win.parent !== win && hops < 10) {
      win = win.parent;
      hops++;
    }
    return win && win.API ? win.API : null;
  }
  var API = findApi(window) || (window.opener ? findApi(window.opener) : null);
  var connected = false;

  function get(key) {
    return connected ? String(API.LMSGetValue(key) || '') : '';
  }
  function set(key, value) {
    if (connected) API.LMSSetValue(key, String(value));
  }
  function commit() {
    if (connected) API.LMSCommit('');
  }

  // ─── State ───────────────────────────────────────────────────────────────
  var slides = COURSE.slides;
  var check = COURSE.check;
  var state = { slide: 0, answers: check.map(function () { return null; }) };
  var started = Date.now();
  var finished = false;
  var passed = false;

  if (API) connected = String(API.LMSInitialize('')) === 'true';
  if (connected) {
    var status = get('cmi.core.lesson_status');
    passed = status === 'passed';
    if (status === 'not attempted' || status === '') set('cmi.core.lesson_status', 'incomplete');
    if (get('cmi.core.entry') === 'resume') {
      try {
        var saved = JSON.parse(get('cmi.suspend_data') || '{}');
        if (typeof saved.slide === 'number') state.slide = Math.max(0, Math.min(slides.length - 1, saved.slide));
        if (Array.isArray(saved.answers)) state.answers = check.map(function (_, i) {
          return typeof saved.answers[i] === 'number' ? saved.answers[i] : null;
        });
      } catch {
        // A malformed suspend_data starts the course over rather than failing to launch.
      }
    }
    commit();
  }

  function save() {
    set('cmi.core.lesson_location', slides[state.slide].id);
    set('cmi.suspend_data', JSON.stringify({ slide: state.slide, answers: state.answers }));
    commit();
  }

  /** CMITimespan, HHHH:MM:SS.SS. */
  function timespan(ms) {
    var s = Math.max(0, Math.round(ms / 10) / 100);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = (s % 60).toFixed(2);
    function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
    return pad(h, 4) + ':' + pad(m, 2) + ':' + pad(sec, 5);
  }

  function finish() {
    if (finished || !connected) return;
    finished = true;
    save();
    set('cmi.core.session_time', timespan(Date.now() - started));
    set('cmi.core.exit', passed ? '' : 'suspend');
    commit();
    API.LMSFinish('');
  }
  window.addEventListener('pagehide', finish);
  window.addEventListener('beforeunload', finish);

  function score() {
    var answered = state.answers.every(function (a) { return a !== null; });
    var correct = state.answers.filter(function (a, i) { return a === check[i].answer; }).length;
    return { answered: answered, correct: correct, pct: Math.round((correct / check.length) * 100) };
  }

  function report() {
    var s = score();
    if (!s.answered) return s;
    set('cmi.core.score.min', 0);
    set('cmi.core.score.max', 100);
    set('cmi.core.score.raw', s.pct);
    if (s.correct >= COURSE.passMark.correct) {
      passed = true;
      set('cmi.core.lesson_status', 'passed');
    }
    commit();
    return s;
  }

  // ─── Rendering ───────────────────────────────────────────────────────────
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (attrs[k] == null) continue;
      if (k === 'class') el.className = attrs[k];
      else if (k === 'text') el.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), attrs[k]);
      else el.setAttribute(k, attrs[k]);
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
  }

  function lines(body) {
    if (!body || !body.length) return null;
    return h.apply(null, ['ul', { class: 'body' }].concat(body.map(function (t) { return h('li', { text: t }); })));
  }

  function stepList(steps) {
    if (!steps || !steps.length) return null;
    return h.apply(null, ['ol', { class: 'steps' }].concat(steps.map(function (s) {
      return h('li', { class: 'step ' + (s.tone || 'plain') },
        h('span', { class: 'n', text: s.n ? String(s.n) : '' }),
        h('span', { class: 'text', text: s.text }),
        s.note ? h('span', { class: 'note', text: s.note }) : null);
    })));
  }

  function hotspots(points) {
    var detail = h('p', { class: 'detail', 'aria-live': 'polite', text: 'Select a point to see what you do there.' });
    var buttons = points.map(function (p) {
      return h('button', {
        type: 'button',
        class: 'point',
        onclick: function () {
          detail.textContent = 'Step ' + p.n + ', ' + p.label + ': ' + p.detail;
          buttons.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
          this.setAttribute('aria-pressed', 'true');
        },
        'aria-pressed': 'false',
      }, h('span', { class: 'n', text: String(p.n) }), p.label);
    });
    return h('div', { class: 'hotspots' }, h.apply(null, ['div', { class: 'points' }].concat(buttons)), detail);
  }

  function gauge() {
    var psi = COURSE.gaugeStartPsi;
    var reading = h('span', { class: 'psi', text: psi + ' psi' });
    var bar = h('span', { class: 'fill' });
    bar.style.width = '100%';
    var btn = h('button', {
      type: 'button',
      class: 'btn',
      onclick: function () {
        btn.disabled = true;
        var t = setInterval(function () {
          psi = Math.max(0, psi - 150);
          reading.textContent = psi + ' psi';
          bar.style.width = (psi / COURSE.gaugeStartPsi) * 100 + '%';
          if (psi === 0) {
            clearInterval(t);
            reading.textContent = '0 psi. Now isolate control power.';
          }
        }, 60);
      },
    }, 'Bleed the accumulator');
    return h('div', { class: 'gauge' }, h('span', { class: 'label', text: 'Gauge PG-3' }), h('span', { class: 'track' }, bar), reading, btn);
  }

  function ordering(steps) {
    var picked = [];
    var answer = steps.map(function (s) { return s.n; }).sort(function (a, b) { return a - b; });
    var out = h('p', { class: 'detail', 'aria-live': 'polite', text: 'Not scored.' });
    var list = h('ol', { class: 'picked' });
    var buttons = steps.map(function (s) {
      return h('button', {
        type: 'button',
        class: 'point wide',
        onclick: function () {
          this.disabled = true;
          picked.push(s.n);
          list.appendChild(h('li', { text: s.text }));
          if (picked.length === steps.length) {
            var right = picked.every(function (n, i) { return n === answer[i]; });
            out.textContent = right ? 'That is the order in the procedure.' : 'Not quite. The procedure order is steps ' + answer.join(', ') + '.';
          }
        },
      }, s.text);
    });
    var reset = h('button', {
      type: 'button',
      class: 'link',
      onclick: function () { render(); },
    }, 'Start again');
    return h('div', { class: 'ordering' }, h.apply(null, ['div', { class: 'points' }].concat(buttons)), list, out, reset);
  }

  function quiz(qi) {
    var q = check[qi];
    var group = h('div', { class: 'options', role: 'radiogroup', 'aria-label': q.q });
    q.options.forEach(function (o, oi) {
      group.appendChild(h('button', {
        type: 'button',
        role: 'radio',
        class: 'option',
        'aria-checked': String(state.answers[qi] === oi),
        onclick: function () {
          state.answers[qi] = oi;
          save();
          render();
        },
      }, o));
    });
    return h('div', { class: 'quiz' }, h('p', { class: 'question', text: q.q }), group,
      h('p', { class: 'detail', text: 'Question ' + (qi + 1) + ' of ' + check.length + '. You can change your answer.' }));
  }

  function result() {
    var s = report();
    if (!s.answered) {
      var missing = state.answers.map(function (a, i) { return a === null ? i + 1 : null; }).filter(Boolean);
      return h('div', { class: 'result' }, h('p', { class: 'big', text: 'Not finished yet' }),
        h('p', { text: 'Answer question ' + missing.join(' and ') + ' to see your result.' }));
    }
    var ok = s.correct >= COURSE.passMark.correct;
    var review = h.apply(null, ['ol', { class: 'review' }].concat(check.map(function (q, i) {
      var right = state.answers[i] === q.answer;
      return h('li', { class: right ? 'right' : 'wrong' },
        h('strong', { text: (right ? 'Correct. ' : 'Not this time. ') }), q.why);
    })));
    return h('div', { class: 'result' },
      h('p', { class: 'big', text: ok ? 'Passed, ' + s.pct + '%' : s.correct + ' of ' + check.length + ' correct' }),
      h('p', { text: ok
        ? 'Your result has been sent to your LMS. Field verification with your supervisor is next.'
        : 'You need all ' + COURSE.passMark.correct + '. Retries are unlimited.' }),
      review,
      ok ? null : h('button', {
        type: 'button',
        class: 'btn',
        onclick: function () {
          state.answers = check.map(function () { return null; });
          go(slides.findIndex(function (sl) { return sl.kind === 'quiz'; }));
        },
      }, 'Try the questions again'));
  }

  function go(i) {
    state.slide = Math.max(0, Math.min(slides.length - 1, i));
    save();
    render();
    var hd = root.querySelector('h1');
    if (hd) hd.focus();
  }

  function render() {
    var s = slides[state.slide];
    var lesson = s.lesson ? COURSE.lessons[s.lesson - 1] : null;
    var stage;
    switch (s.kind) {
      case 'hotspot': stage = hotspots(s.hotspots || []); break;
      case 'gauge': stage = h('div', null, stepList(s.steps), gauge()); break;
      case 'ordering': stage = ordering(s.steps || []); break;
      case 'quiz': stage = quiz(s.questionIndex); break;
      case 'result': stage = result(); break;
      default: stage = stepList(s.steps);
    }

    root.textContent = '';
    root.appendChild(h('header', { class: 'top' },
      h('span', { class: 'title', text: COURSE.title }),
      h('span', { class: 'where', text: lesson ? 'Lesson ' + s.lesson + ': ' + lesson : 'Introduction' })));
    if (!connected) root.appendChild(h('p', { class: 'preview', text: 'Preview. No LMS is connected, so nothing is recorded.' }));
    // Prefixed, so a slide kind never collides with a widget's class (.gauge).
    root.appendChild(h('main', { class: 'slide kind-' + s.kind },
      s.revision ? h('span', { class: 'badge', text: 'Updated for rev ' + s.revision }) : null,
      h('h1', { tabindex: '-1', text: s.heading }),
      lines(s.body),
      stage,
      s.callout ? h('p', { class: 'callout', text: s.callout }) : null,
      h('details', { class: 'transcript' }, h('summary', { text: 'Transcript' }), h('p', { text: s.narration })),
      h('p', { class: 'source', text: 'Source: ' + s.source.doc + ', ' + s.source.ref })));
    root.appendChild(h('nav', { class: 'bar', 'aria-label': 'Course navigation' },
      h('button', { type: 'button', class: 'btn ghost', disabled: state.slide === 0 ? 'disabled' : null, onclick: function () { go(state.slide - 1); } }, 'Back'),
      h('span', { class: 'count', text: (state.slide + 1) + ' of ' + slides.length }),
      h('button', { type: 'button', class: 'btn', disabled: state.slide === slides.length - 1 ? 'disabled' : null, onclick: function () { go(state.slide + 1); } }, 'Next')));
  }

  render();
  save();
})();
