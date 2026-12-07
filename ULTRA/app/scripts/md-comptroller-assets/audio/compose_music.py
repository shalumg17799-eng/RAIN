"""Original background music for the 60-second Tax Connect video.

Composed and synthesized entirely in code (numpy only): no samples, no
downloads, no third-party recordings, so there is nothing to license.

Form (D major, 96 BPM, 4/4 -> one bar = 2.5 s, 24 bars = 60 s), lined up
with the script beats in lib/copy.mjs:
  bars  1-4   (0:00-0:10)  soft pad alone          "Your Maryland taxes..." / "Meet..."
  bars  5-12  (0:10-0:30)  + bell arpeggio, bass    file / pay / plan / balance
  bars 13-20  (0:30-0:50)  + light pulse, fuller    4 billion records / create account
  bars 21-23  (0:50-0:57.5) pulse drops, arpeggio   call to action, languages
  bar  24     (0:57.5-60)  final D chord rings out  end card

Usage: python3 compose_music.py <out.wav>
"""
import sys
import wave

import numpy as np

SR = 48_000
BPM = 96
BEAT = 60 / BPM            # 0.625 s
BAR = 4 * BEAT             # 2.5 s
BARS = 24
DUR = BARS * BAR           # 60 s
N = int(DUR * SR)
rng = np.random.default_rng(20261012)


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


# I - vi - IV - V in D major, voiced close around middle C for the pad.
CHORDS = {
    'D':  [50, 57, 62, 66, 69],   # D3 A3 D4 F#4 A4
    'Bm': [47, 54, 59, 62, 66],   # B2 F#3 B3 D4 F#4
    'G':  [43, 55, 59, 62, 67],   # G2 G3 B3 D4 G4
    'A':  [45, 57, 61, 64, 69],   # A2 A3 C#4 E4 A4
    'Em': [52, 55, 59, 64, 67],
}
PROG = ['D', 'Bm', 'G', 'A'] * 5 + ['D', 'G', 'A', 'D']
ARP_NOTES = {  # chord tones for the bell arpeggio, an octave up
    'D': [74, 78, 81, 86], 'Bm': [71, 74, 78, 83], 'G': [67, 71, 74, 79], 'A': [69, 73, 76, 81], 'Em': [64, 67, 71, 76],
}

t = np.arange(N) / SR
L = np.zeros(N)
R = np.zeros(N)


def env_adsr(n, a, d, s, r_len):
    """Attack/decay/sustain then release over the last r_len samples."""
    e = np.full(n, s, dtype=float)
    a_n, d_n = int(a * SR), int(d * SR)
    e[:a_n] = np.linspace(0, 1, a_n, endpoint=False)
    e[a_n:a_n + d_n] = np.linspace(1, s, d_n, endpoint=False)
    r_n = int(r_len * SR)
    e[-r_n:] *= np.linspace(1, 0, r_n) ** 1.5
    return e


def one_pole_lp(x, cutoff):
    """Cheap low-pass: vectorised via exponential smoothing in blocks."""
    a = np.exp(-2 * np.pi * cutoff / SR)
    # IIR y[n] = (1-a) x[n] + a y[n-1]  -> use lfilter-free trick with cumulative ops per block
    y = np.empty_like(x)
    acc = 0.0
    block = 4096
    for i in range(0, len(x), block):
        seg = x[i:i + block]
        k = np.arange(len(seg))
        w = a ** k
        # y[i+k] = a^(k+1) acc + (1-a) * sum_{j<=k} a^(k-j) seg[j]
        conv = np.convolve(seg, (1 - a) * w)[:len(seg)]
        y[i:i + len(seg)] = conv + acc * a * w
        acc = y[i + len(seg) - 1]
    return y


def pad_voice(freq, n, detune_cents):
    """Soft, warm pad: band-limited saw (additive) slightly detuned."""
    tt = np.arange(n) / SR
    f = freq * 2 ** (detune_cents / 1200)
    out = np.zeros(n)
    for h in range(1, 9):
        if f * h > 9000:
            break
        out += np.sin(2 * np.pi * f * h * tt + rng.uniform(0, 2 * np.pi)) / (h ** 1.35)
    # gentle vibrato-free chorus: second voice
    f2 = freq * 2 ** (-detune_cents / 1200)
    for h in range(1, 6):
        out += 0.7 * np.sin(2 * np.pi * f2 * h * tt + rng.uniform(0, 2 * np.pi)) / (h ** 1.5)
    return out


# ─── Pad (all 24 bars), chords overlap a little for legato ──────────────────
for bar, name in enumerate(PROG):
    start = int(bar * BAR * SR)
    length = int((BAR + 0.9) * SR) if bar < BARS - 1 else N - start
    length = min(length, N - start)
    last = bar == BARS - 1
    e = env_adsr(length, 0.55 if bar else 1.0, 0.4, 0.85, 1.4 if not last else 2.4)
    for i, m in enumerate(CHORDS[name]):
        if m < 54:
            continue                      # the bass owns everything below F#3
        gain = 0.05
        vl = pad_voice(hz(m), length, 6 + i)
        vr = pad_voice(hz(m), length, -(6 + i))
        mid = 0.5 * (vl + vr)
        # 70% shared, 30% per side: wide but solid in mono
        L[start:start + length] += gain * (0.7 * mid + 0.3 * vl) * e
        R[start:start + length] += gain * (0.7 * mid + 0.3 * vr) * e

# Intro swell: the pad fades up over the first bar.
L[:int(1.2 * SR)] *= np.linspace(0, 1, int(1.2 * SR)) ** 1.2
R[:int(1.2 * SR)] *= np.linspace(0, 1, int(1.2 * SR)) ** 1.2
L = one_pole_lp(L, 2600)
R = one_pole_lp(R, 2600)
# High-pass the pad at ~160 Hz so it never muddies the bass or a voice.
L = L - one_pole_lp(L, 160)
R = R - one_pole_lp(R, 160)
# The pad carries the dynamics of the piece: quiet intro, full middle.
PAD_SHAPE = [(0, 0.85), (10, 0.85), (12.5, 0.75), (30, 0.8), (32.5, 0.92), (50, 0.92), (52.5, 0.75), (60, 0.7)]
shape = np.interp(t, [p[0] for p in PAD_SHAPE], [p[1] for p in PAD_SHAPE])
L *= shape
R *= shape


# ─── Bell arpeggio (bars 5-23): 8th notes up and down the chord ──────────────
def bell(freq, n):
    tt = np.arange(n) / SR
    tone = (np.sin(2 * np.pi * freq * tt)
            + 0.35 * np.sin(2 * np.pi * freq * 2 * tt) * np.exp(-tt * 6)
            + 0.12 * np.sin(2 * np.pi * freq * 3.01 * tt) * np.exp(-tt * 9))
    e = np.exp(-tt * 3.2)
    e[:int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
    return tone * e


ARP_PATTERN = [0, 1, 2, 3, 2, 1, 2, 0]
eighth = BEAT / 2
for bar in range(4, 23):
    name = PROG[bar]
    notes = ARP_NOTES[name]
    level = 0.062 if bar < 12 else 0.07
    if bar >= 20:
        level = 0.058
    for k, idx in enumerate(ARP_PATTERN):
        on = bar * BAR + k * eighth
        s = int(on * SR)
        n = min(int(1.6 * SR), N - s)
        if n <= 0:
            continue
        b = bell(hz(notes[idx]), n) * level * (1.0 if k % 2 == 0 else 0.8)
        pan = 0.5 + 0.24 * np.sin(2 * np.pi * k / 8 + bar * np.pi / 2)  # drift, centred over each bar
        L[s:s + n] += b * (1 - pan) * 1.4
        R[s:s + n] += b * pan * 1.4

# A last, gentle arpeggio over the final chord (bar 24), slowing down.
for k, idx in enumerate([0, 1, 2, 3]):
    on = 23 * BAR + k * BEAT * 0.9
    s = int(on * SR)
    n = min(int(2.2 * SR), N - s)
    b = bell(hz(ARP_NOTES['D'][idx]), n) * 0.045
    L[s:s + n] += b * 0.7
    R[s:s + n] += b * 0.7


# ─── Bass (bars 5-23): root on each beat, soft round tone ───────────────────
def bass_note(freq, n):
    tt = np.arange(n) / SR
    tone = np.sin(2 * np.pi * freq * tt) + 0.25 * np.sin(2 * np.pi * freq * 2 * tt)
    e = np.exp(-tt * 2.4)
    e[:int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))
    return tone * e


for bar in range(4, 23):
    root = CHORDS[PROG[bar]][0]
    while root > 47:
        root -= 12
    for beat in range(4):
        if bar < 12 and beat % 2 == 1:
            continue                      # half notes first, quarters later
        s = int((bar * BAR + beat * BEAT) * SR)
        n = min(int(0.9 * SR), N - s)
        v = bass_note(hz(root), n) * (0.1 if beat == 0 else 0.075)
        L[s:s + n] += v
        R[s:s + n] += v
# Final low D under the last chord.
s = int(23 * BAR * SR)
n = N - s
v = bass_note(hz(38), n) * 0.1 * np.exp(-np.arange(n) / SR * 0.4)
L[s:] += v
R[s:] += v


# ─── Light pulse (bars 13-20): soft kick on 1 and 3, shaker on 8ths ─────────
def kick(n):
    tt = np.arange(n) / SR
    f = 50 + 70 * np.exp(-tt * 28)
    phase = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(phase) * np.exp(-tt * 9)


def shaker(n):
    noise = rng.normal(0, 1, n)
    hp = noise - one_pole_lp(noise, 3500)
    tt = np.arange(n) / SR
    e = np.exp(-tt * 45)
    e[:int(0.003 * SR)] *= np.linspace(0, 1, int(0.003 * SR))
    return hp * e


for bar in range(12, 20):
    for beat in (0, 2):
        s = int((bar * BAR + beat * BEAT) * SR)
        n = int(0.35 * SR)
        k = kick(n) * 0.16
        L[s:s + n] += k
        R[s:s + n] += k
    for e8 in range(8):
        s = int((bar * BAR + e8 * eighth) * SR)
        n = int(0.12 * SR)
        sh = shaker(n) * (0.018 if e8 % 2 else 0.011)
        L[s:s + n] += sh * 0.8
        R[s:s + n] += sh * 1.1


# ─── Room: convolution with a synthetic, decorrelated stereo tail ───────────
def tail(seed):
    r = np.random.default_rng(seed)
    n = int(2.6 * SR)
    tt = np.arange(n) / SR
    ir = r.normal(0, 1, n) * np.exp(-tt * 2.7)
    ir = one_pole_lp(ir, 5000)
    ir[:int(0.012 * SR)] = 0            # short pre-delay
    return ir / np.sqrt(np.sum(ir ** 2))


def convolve(x, ir):
    size = 1 << int(np.ceil(np.log2(len(x) + len(ir))))
    y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)
    return y[:len(x)]


dry_l, dry_r = L.copy(), R.copy()
wet_l = convolve(dry_l, tail(1))
wet_r = convolve(dry_r, tail(2))
L = 0.78 * dry_l + 0.32 * wet_l
R = 0.78 * dry_r + 0.32 * wet_r

# ─── Arrangement dynamics: the whole mix builds into the middle section ──────
ARC = [(0, 0.8), (9.5, 0.85), (10.5, 0.85), (29.5, 0.84), (30.5, 1.0), (49.5, 1.0), (50.5, 0.86), (57.5, 0.86), (60, 0.86)]
arc = np.interp(t, [p[0] for p in ARC], [p[1] for p in ARC])
L *= arc
R *= arc

# ─── Master: fade the last 2 s, soft-clip, normalise to -1 dBFS ──────────────
fade = int(2.2 * SR)
curve = np.linspace(1, 0, fade) ** 2
L[-fade:] *= curve
R[-fade:] *= curve
L[:int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))
R[:int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))
stereo = np.stack([L, R], axis=1)
stereo = np.tanh(stereo * 1.2) / np.tanh(1.2)
stereo /= np.max(np.abs(stereo)) / 10 ** (-1 / 20)

out = sys.argv[1] if len(sys.argv) > 1 else 'music_bed.wav'
pcm = (stereo * 32767).astype('<i2')
with wave.open(out, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f'wrote {out}: {DUR:.1f} s, {SR} Hz stereo')
