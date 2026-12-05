import React, { useEffect, useId, useMemo, useState } from 'react';
import { TOAST_STATES, buildFrameLayers, type ToastStateKey } from './toastFrames';

interface ToastProps {
  state: ToastStateKey;
  size?: number;
  walking?: boolean;
  className?: string;
}

/** The site mascot: a 4-frame SVG toast whose mood is picked by `state`. */
const Toast: React.FC<ToastProps> = ({ state, size = 120, walking = false, className }) => {
  const uid = useId().replace(/:/g, '');
  const [frame, setFrame] = useState(0);
  const cfg = TOAST_STATES[state];
  const gradId = `toastGrad_${state}_${uid}`;

  useEffect(() => {
    const id = window.setInterval(() => setFrame(f => (f + 1) % 4), 1000 / (walking ? 8 : cfg.defaultFps));
    return () => window.clearInterval(id);
  }, [cfg.defaultFps, walking]);

  const markup = useMemo(() => buildFrameLayers(state, frame, gradId, walking), [state, frame, gradId, walking]);
  const c = cfg.colors;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={c.breadTop} />
          <stop offset="55%" stopColor={c.breadMid} />
          <stop offset="100%" stopColor={c.breadBot} />
        </linearGradient>
      </defs>
      <g dangerouslySetInnerHTML={{ __html: markup }} />
    </svg>
  );
};

export default Toast;
