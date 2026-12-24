import React, { useEffect, useRef, useState } from 'react';

const handles = ['-left-[3px] -top-[3px]', '-right-[3px] -top-[3px]', '-left-[3px] -bottom-[3px]', '-right-[3px] -bottom-[3px]'];

/** Hover: a design-tool selection box, with the word's real size underneath. */
export const DesignerWord = () => {
  const ref = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState('');

  return (
    <span
      ref={ref}
      className="group relative inline-block"
      onMouseEnter={() => setSize(`${ref.current?.offsetWidth} × ${ref.current?.offsetHeight}`)}
    >
      designer
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-x-1.5 inset-y-0 scale-110 border border-accent opacity-0 transition duration-200 ease-out group-hover:scale-100 group-hover:opacity-100"
      >
        {handles.map(position => (
          <span key={position} className={`absolute h-1.5 w-1.5 border border-accent bg-white ${position}`} />
        ))}
        <span className="absolute left-full top-1/2 ml-2.5 -translate-y-1/2 whitespace-nowrap rounded-sm bg-accent px-1.5 py-0.5 font-vietnam text-[11px] leading-tight tracking-normal text-white">
          {size}
        </span>
      </span>
    </span>
  );
};

// The tag as [text, colour] pieces, like syntax highlighting.
const tokens = [
  ['<', 'text-black/30'],
  ['engineering', 'text-accent'],
  [' />', 'text-black/30'],
] as const;
const length = tokens.reduce((sum, [text]) => sum + text.length, 0);

/** Hover: the word is retyped as a code tag, in the title font. */
export const EngineeringWord = () => {
  const [typed, setTyped] = useState<number | null>(null);
  const timer = useRef<number>();

  const stop = () => window.clearInterval(timer.current);
  useEffect(() => stop, []);

  const start = () => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyped(length);
      return;
    }
    setTyped(0);
    let count = 0;
    timer.current = window.setInterval(() => {
      setTyped(++count);
      if (count >= length) stop();
    }, 30);
  };

  const reset = () => {
    stop();
    setTyped(null);
  };

  let remaining = typed ?? 0;

  return (
    <em className="relative inline-block italic font-castoro" onMouseEnter={start} onMouseLeave={reset}>
      {/* The real word holds the space, so the line doesn't shift. */}
      <span className={typed === null ? undefined : 'opacity-0'}>engineering</span>
      {typed !== null && (
        <span aria-hidden className="absolute left-0 top-0 whitespace-pre">
          {tokens.map(([text, colour]) => {
            const shown = text.slice(0, Math.max(0, remaining));
            remaining -= text.length;
            return (
              <span key={text} className={colour}>
                {shown}
              </span>
            );
          })}
          <span className="ml-1 inline-block h-[0.8em] w-[2px] animate-pulse bg-accent align-baseline" />
        </span>
      )}
    </em>
  );
};
