'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Toast from './Toast';
import type { ToastStateKey } from './toastFrames';

const SIZE = 120;
const SPEED = 70; // px per second

const CALM_REMARKS = [
  'Oh, hi!',
  'Careful, I’m warm.',
  'Just stretching my legs.',
  'Butter me up, why don’t you.',
  'Still writing that case study!',
  'Nice cursor.',
];
const WARM_REMARKS = ['Okay, that tickles…', 'You really like poking me, huh?', 'Hehe… stop it…'];
const TOASTY_REMARKS = ['Getting a little toasty here…', 'Is it warm in here?', 'I’m starting to feel crispy…'];
const ANGRY_REMARKS = [
  'BE PATIENT!! IT’S NOT READY YET!!',
  'I SAID IT’S NOT READY!!',
  'THE APP IS STILL BAKING!!',
  'QUIT POKING ME!! BE PATIENT!!',
];
const HOVER_REMARKS = ['Hi! I’m the mascot of uOttaSuite.'];

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

type Tone = { freq: number; end?: number; dur: number; type?: OscillatorType; delay?: number };

/** Tiny synthesized sound effects — no audio files needed. */
const useBlips = () => {
  const ctxRef = useRef<AudioContext | null>(null);

  return useCallback((tones: Tone[]) => {
    try {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) return;
      const ctx = (ctxRef.current ??= new Ctx());
      if (ctx.state === 'suspended') void ctx.resume();
      tones.forEach(t => {
        const start = ctx.currentTime + (t.delay ?? 0);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = t.type ?? 'square';
        osc.frequency.setValueAtTime(t.freq, start);
        if (t.end) osc.frequency.exponentialRampToValueAtTime(t.end, start + t.dur);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.14, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + t.dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + t.dur + 0.02);
      });
    } catch {
      /* audio unavailable — stay silent */
    }
  }, []);
};

// Soft sine "bloop" bubbles — quick upward sweeps feel like pops, downward sweeps like deflating
const SOUNDS = {
  hover: [{ freq: 420, end: 640, dur: 0.07, type: 'sine' as const }],
  calm: [
    { freq: 340, end: 620, dur: 0.09, type: 'sine' as const },
    { freq: 480, end: 820, dur: 0.08, type: 'sine' as const, delay: 0.07 },
  ],
  toasty: [
    { freq: 300, end: 480, dur: 0.1, type: 'sine' as const },
    { freq: 260, end: 420, dur: 0.1, type: 'sine' as const, delay: 0.1 },
    { freq: 220, end: 360, dur: 0.12, type: 'sine' as const, delay: 0.2 },
  ],
  cooked: [
    { freq: 520, end: 130, dur: 0.18, type: 'sine' as const },
    { freq: 440, end: 110, dur: 0.2, type: 'sine' as const, delay: 0.1 },
  ],
};

const ToastWalker: React.FC = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const xRef = useRef(40);
  const dirRef = useRef<1 | -1>(1);
  const pausedRef = useRef(false);
  const [x, setX] = useState(40);
  const [dir, setDir] = useState<1 | -1>(1);
  const [mood, setMood] = useState<ToastStateKey>('not_cooked');
  const [remark, setRemark] = useState<string | null>(null);
  const clickCount = useRef(0);
  const resetTimer = useRef<number | undefined>(undefined);
  const [angry, setAngry] = useState(false);
  const hideTimer = useRef<number | undefined>(undefined);
  const hoverCooldown = useRef(0);
  const blip = useBlips();

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(40, now - last) / 1000;
      last = now;
      const width = stageRef.current?.clientWidth ?? 0;
      if (!pausedRef.current && width > SIZE) {
        const max = width - SIZE;
        let next = xRef.current + dirRef.current * SPEED * dt;
        if (next <= 0 || next >= max) {
          next = Math.min(max, Math.max(0, next));
          dirRef.current = dirRef.current === 1 ? -1 : 1;
          setDir(dirRef.current);
        }
        xRef.current = next;
        setX(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hideTimer.current);
      window.clearTimeout(resetTimer.current);
    };
  }, []);

  const say = (text: string, nextMood: ToastStateKey, holdMs: number, isAngry = false) => {
    window.clearTimeout(hideTimer.current);
    pausedRef.current = true;
    setRemark(text);
    setAngry(isAngry);
    setMood(nextMood);
    hideTimer.current = window.setTimeout(() => {
      setRemark(null);
      setAngry(false);
      setMood('not_cooked');
      pausedRef.current = false;
    }, holdMs);
  };

  const handleClick = () => {
    clickCount.current += 1;
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => {
      clickCount.current = 0;
    }, 8000);
    const n = clickCount.current;

    if (n >= 30) {
      say(pick(ANGRY_REMARKS), 'cooked', 2600, true);
      blip(SOUNDS.cooked);
    } else if (n >= 22) {
      say(pick(TOASTY_REMARKS), 'toasty', 1500);
      blip(SOUNDS.toasty);
    } else if (n >= 10) {
      say(pick(WARM_REMARKS), 'not_cooked', 1300);
      blip(SOUNDS.calm);
    } else {
      say(pick(CALM_REMARKS), 'not_cooked', 1500);
      blip(SOUNDS.calm);
    }
  };

  const handleHover = () => {
    const now = Date.now();
    if (remark || now - hoverCooldown.current < 4000) return;
    hoverCooldown.current = now;
    say(pick(HOVER_REMARKS), 'not_cooked', 2400);
    blip(SOUNDS.hover);
  };

  return (
    <div ref={stageRef} className="relative w-full h-[190px] mt-10 select-none">
      <div className="absolute left-0 right-0 bottom-3 h-px bg-[rgb(229,229,229)]" />

      <div
        className="absolute bottom-3 will-change-transform"
        style={{ width: SIZE, height: SIZE, transform: `translateX(${x}px)` }}
      >
        <AnimatePresence>
          {remark && (
            <div key={remark} className="pointer-events-none absolute left-1/2 -top-9 z-10 -translate-x-1/2">
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.9 }}
              animate={
                angry
                  ? { opacity: 1, y: 0, scale: 1.1, x: [0, -4, 4, -3, 3, 0] }
                  : { opacity: 1, y: 0, scale: 1 }
              }
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.2 }}
              className={`whitespace-nowrap rounded-xl border px-3 py-1.5 font-vietnam text-xs shadow-sm ${angry ? 'border-red-500 bg-red-50 font-bold text-red-600' : 'border-[rgb(229,229,229)] bg-white text-black'}`}
            >
              {remark}
            </motion.div>
            </div>
          )}
        </AnimatePresence>

        <button
          type="button"
          data-cursor="sticker"
          onClick={handleClick}
          onMouseEnter={handleHover}
          aria-label="Poke the toast"
          className="block border-0 bg-transparent p-0"
          style={{ transform: `scaleX(${dir})`, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.15))' }}
        >
          <Toast state={mood} size={SIZE} walking={!remark} />
        </button>
      </div>
    </div>
  );
};

export default ToastWalker;
