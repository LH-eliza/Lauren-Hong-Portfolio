/* Toast mascot frame data, ported from the toast SVG animation studio. */

export type ToastStateKey = 'not_cooked' | 'toasty' | 'cooked' | 'dizzy';

interface ToastStateConfig {
  key: ToastStateKey;
  name: string;
  defaultFps: number;
  colors: {
    crustOuter: string;
    crustInner: string;
    breadTop: string;
    breadMid: string;
    breadBot: string;
    toastShade: string;
    toastShadeOpacity: string;
    crumbDot: string;
    limb: string;
  };
  [extra: string]: unknown;
}

    export const TOAST_STATES: Record<ToastStateKey, ToastStateConfig> = {
      not_cooked: {
        key: 'not_cooked',
        name: "We're Not Cooked",
        shortLabel: 'Not Cooked',
        tagline: 'Golden-tan slice, happy smile, gentle bounce & blinking dot eyes',
        badgeText: 'Safe',
        badgeStyle: 'background: #fef3c7; color: #92400e; border-color: #fcd34d;',
        uiStatusText: "App Status: We're Not Cooked",
        defaultMeter: 15,
        defaultFps: 5,
        colors: {
          crustOuter: '#8c5327',
          crustInner: '#b5743c',
          breadTop: '#faeccb',
          breadMid: '#e8bf7a',
          breadBot: '#d39748',
          toastShade: '#c68236',
          toastShadeOpacity: '0.45',
          crumbDot: '#a36629',
          limb: '#141414'
        }
      },
      toasty: {
        key: 'toasty',
        name: 'Getting Toasty',
        shortLabel: 'Getting Toasty',
        tagline: 'Deep amber toast, rising heat waves, sweat drop & nervous wavy mouth',
        badgeText: 'Warning',
        badgeStyle: 'background: #ffedd5; color: #9a3412; border-color: #fdba74;',
        uiStatusText: 'App Status: Getting Toasty...',
        defaultMeter: 55,
        defaultFps: 7,
        colors: {
          crustOuter: '#5c2d12',
          crustInner: '#8a461c',
          breadTop: '#e39e46',
          breadMid: '#c47125',
          breadBot: '#9e4f16',
          toastShade: '#7a340c',
          toastShadeOpacity: '0.68',
          crumbDot: '#692c0a',
          limb: '#141414'
        }
      },
      cooked: {
        key: 'cooked',
        name: "We're Cooked!",
        shortLabel: "We're Cooked!",
        tagline: 'Charred dark toast, rising smoke puffs, embers, X eyes & flailing arms',
        badgeText: 'Critical',
        badgeStyle: 'background: #e4e4e7; color: #18181b; border-color: #a1a1aa;',
        uiStatusText: "App Status: We're Cooked!",
        defaultMeter: 90,
        defaultFps: 11,
        colors: {
          crustOuter: '#14100f',
          crustInner: '#29201d',
          breadTop: '#473934',
          breadMid: '#302521',
          breadBot: '#1f1715',
          toastShade: '#120d0c',
          toastShadeOpacity: '0.88',
          crumbDot: '#0d0908',
          limb: '#111111'
        }
      },
      dizzy: {
        key: 'dizzy',
        name: 'Over-Clicked & Dizzy',
        shortLabel: 'Dizzy (10+ Clicks)',
        tagline: '10+ rapid clicks • Counter-rotating swirly eyes, wobbly posture & orbiting stars',
        badgeText: '10+ Clicks',
        badgeStyle: 'background: #f3e8ff; color: #6b21a8; border-color: #d8b4fe;',
        uiStatusText: 'App Status: Whoa! Too Many Clicks (Dizzy)',
        defaultMeter: 25,
        defaultFps: 9,
        colors: {
          crustOuter: '#844e24',
          crustInner: '#ad6e38',
          breadTop: '#f8e6be',
          breadMid: '#e4b870',
          breadBot: '#ce9042',
          toastShade: '#bf7c32',
          toastShadeOpacity: '0.48',
          crumbDot: '#9c6025',
          limb: '#141414'
        }
      }
    };

    /**
     * Generates a clean spiral (swirly) eye SVG group rotated around (cx, cy).
     */
    function renderSwirlEye(cx: number, cy: number, angleDeg: number, strokeColor: string) {
      return `<g transform="translate(${cx}, ${cy}) rotate(${angleDeg})">` +
        `<path d="M 0 0 C 1.4 -1.4, 3.3 -0.5, 2.8 1.6 C 2.2 4.0, -1.3 4.7, -3.3 2.7 C -5.7 0.3, -4.8 -4.3, -1.3 -5.9 C 2.7 -7.7, 7.3 -5.0, 7.7 -0.1" ` +
        `fill="none" stroke="${strokeColor}" stroke-width="2.1" stroke-linecap="round"/></g>`;
    }

    /**
     * Builds the inner SVG layers (bread body, limbs, facial expression, and effects)
     * for a given state and frame index (0..3).
     */
    export function buildFrameLayers(
  stateKey: ToastStateKey,
  frameIdx: number,
  gradId: string,
  walking = false
) {
      const cfg = TOAST_STATES[stateKey] || TOAST_STATES.not_cooked;
      const c = cfg.colors;

      // Reference toast silhouette path (rounded mushroom-top bread slice)
      const breadOuterPath =
        'M 54 76 C 46 66, 48 45, 70 38 C 88 32, 112 32, 130 38 C 152 45, 154 66, 146 76 ' +
        'C 148 96, 149 124, 145 140 C 143 146, 134 147, 118 146 C 105 145, 95 145, 82 146 ' +
        'C 66 147, 57 146, 55 140 C 51 124, 52 96, 54 76 Z';

      const breadInnerPath =
        'M 59 77 C 52 68, 54 49, 73 43 C 89 38, 111 38, 127 43 C 146 49, 148 68, 141 77 ' +
        'C 143 96, 144 122, 140 137 C 138 141, 130 142, 116 141 C 104 140, 96 140, 84 141 ' +
        'C 70 142, 62 141, 60 137 C 56 122, 57 96, 59 77 Z';

      let bodyTransform = 'translate(0, 0)';
      let leftArm = '';
      let rightArm = '';
      let leftLeg = '';
      let rightLeg = '';
      let faceMarkup = '';
      let fxMarkup = '';

      if (stateKey === 'not_cooked') {
        // Gentle idle vertical bob
        const bobY = [0, -2.5, -4, -1.5][frameIdx];
        const tilt = [0, -0.8, 0, 0.8][frameIdx];
        bodyTransform = `translate(0, ${bobY}) rotate(${tilt} 100 100)`;

        // Relaxed curved noodle arms with round hands
        const arms = [
          { l: 'M 56 92 Q 43 102 45 123', lh: [45, 124], r: 'M 144 92 Q 157 102 155 123', rh: [155, 124] },
          { l: 'M 56 92 Q 41 100 43 121', lh: [43, 122], r: 'M 144 92 Q 159 100 157 121', rh: [157, 122] },
          { l: 'M 56 92 Q 40 99 42 120', lh: [42, 121], r: 'M 144 92 Q 160 99 158 120', rh: [158, 121] },
          { l: 'M 56 92 Q 42 101 44 122', lh: [44, 123], r: 'M 144 92 Q 158 101 156 122', rh: [156, 123] }
        ][frameIdx];

        leftArm = `<path d="${arms.l}" fill="none" stroke="${c.limb}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${arms.lh[0]}" cy="${arms.lh[1]}" r="3.6" fill="${c.limb}"/>`;
        rightArm = `<path d="${arms.r}" fill="none" stroke="${c.limb}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${arms.rh[0]}" cy="${arms.rh[1]}" r="3.6" fill="${c.limb}"/>`;

        // Classic straight L-shaped legs/feet from reference image
        leftLeg = `<path d="M 85 144 L 85 175 L 78 175" fill="none" stroke="${c.limb}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
        rightLeg = `<path d="M 116 144 L 116 176 L 123 176" fill="none" stroke="${c.limb}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;

        // Tiny dot eyes (blinking on frame 2) + simple curved happy smile
        const eyes = frameIdx === 2
          ? `<path d="M 73 95 L 79 95" stroke="${c.limb}" stroke-width="2.4" stroke-linecap="round"/><path d="M 121 95 L 127 95" stroke="${c.limb}" stroke-width="2.4" stroke-linecap="round"/>`
          : `<circle cx="76" cy="95" r="2.4" fill="${c.limb}"/><circle cx="124" cy="95" r="2.4" fill="${c.limb}"/>`;

        faceMarkup = `${eyes}<path d="M 92 107 Q 100 113 108 107" fill="none" stroke="${c.limb}" stroke-width="3.4" stroke-linecap="round"/>`;

        if (walking) {
          // Walk cycle: legs stride and cross, arms swing opposite, body bobs on each step
          const stride = [
            { l: 'M 85 144 L 93 175 L 86 175', r: 'M 116 144 L 108 171 L 115 171', a: 1 },
            { l: 'M 85 144 L 85 175 L 78 175', r: 'M 116 144 L 116 176 L 123 176', a: 0 },
            { l: 'M 85 144 L 77 171 L 70 171', r: 'M 116 144 L 124 176 L 131 176', a: -1 },
            { l: 'M 85 144 L 85 175 L 78 175', r: 'M 116 144 L 116 176 L 123 176', a: 0 }
          ][frameIdx];
          const bob = [0, -3, 0, -3][frameIdx];
          bodyTransform = `translate(0, ${bob}) rotate(${stride.a * 1.2} 100 100)`;
          const sw = stride.a * 6;
          leftArm = `<path d="M 56 92 Q ${43 - sw / 2} 102 ${45 - sw} 123" fill="none" stroke="${c.limb}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${45 - sw}" cy="124" r="3.6" fill="${c.limb}"/>`;
          rightArm = `<path d="M 144 92 Q ${157 + sw / 2} 102 ${155 + sw} 123" fill="none" stroke="${c.limb}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${155 + sw}" cy="124" r="3.6" fill="${c.limb}"/>`;
          leftLeg = `<path d="${stride.l}" fill="none" stroke="${c.limb}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
          rightLeg = `<path d="${stride.r}" fill="none" stroke="${c.limb}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
        }
      } else if (stateKey === 'toasty') {
        // Nervous shivering + slight crouch
        const jitter = [
          [-1.2, 0, -0.8],
          [1.2, -1, 0.8],
          [-1.0, 0.5, -0.6],
          [1.0, -0.5, 0.6]
        ][frameIdx];
        bodyTransform = `translate(${jitter[0]}, ${jitter[1]}) rotate(${jitter[2]} 100 100)`;

        // Tense bent fidgeting arms
        const arms = [
          { l: 'M 56 92 Q 42 97 46 116', lh: [46, 117], r: 'M 144 92 Q 158 97 154 116', rh: [154, 117] },
          { l: 'M 56 92 Q 39 93 43 113', lh: [43, 114], r: 'M 144 92 Q 161 93 157 113', rh: [157, 114] },
          { l: 'M 56 92 Q 42 98 47 117', lh: [47, 118], r: 'M 144 92 Q 158 98 153 117', rh: [153, 118] },
          { l: 'M 56 92 Q 40 94 44 114', lh: [44, 115], r: 'M 144 92 Q 160 94 156 114', rh: [156, 115] }
        ][frameIdx];

        leftArm = `<path d="${arms.l}" fill="none" stroke="${c.limb}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${arms.lh[0]}" cy="${arms.lh[1]}" r="3.6" fill="${c.limb}"/>`;
        rightArm = `<path d="${arms.r}" fill="none" stroke="${c.limb}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${arms.rh[0]}" cy="${arms.rh[1]}" r="3.6" fill="${c.limb}"/>`;

        // Nervous tapping feet
        const footLiftL = frameIdx === 1 ? -3 : 0;
        const footLiftR = frameIdx === 3 ? -3 : 0;
        leftLeg = `<path d="M 85 144 L 85 ${175 + footLiftL} L 78 ${175 + footLiftL}" fill="none" stroke="${c.limb}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
        rightLeg = `<path d="M 116 144 L 116 ${176 + footLiftR} L 123 ${176 + footLiftR}" fill="none" stroke="${c.limb}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;

        // Worried eyebrows, dot eyes, wavy mouth
        const waveY = frameIdx % 2 === 0 ? 111 : 108;
        faceMarkup =
          `<path d="M 71 89 L 79 91" stroke="${c.limb}" stroke-width="2.2" stroke-linecap="round"/>` +
          `<path d="M 129 89 L 121 91" stroke="${c.limb}" stroke-width="2.2" stroke-linecap="round"/>` +
          `<circle cx="76" cy="96" r="2.5" fill="${c.limb}"/><circle cx="124" cy="96" r="2.5" fill="${c.limb}"/>` +
          `<path d="M 90 109 Q 95 ${waveY} 100 109 Q 105 ${218 - waveY} 110 109" fill="none" stroke="${c.limb}" stroke-width="3.2" stroke-linecap="round"/>`;

        // Animated falling sweat drop + rising heat waves
        const sweatY = [52, 58, 65, 50][frameIdx];
        const heatShift = frameIdx % 2 === 0 ? 0 : 2.5;
        fxMarkup =
          `<path d="M 132 ${sweatY} C 132 ${sweatY}, 136 ${sweatY + 6}, 136 ${sweatY + 8.5} A 4 4 0 1 1 128 ${sweatY + 8.5} C 128 ${sweatY + 6}, 132 ${sweatY}, 132 ${sweatY} Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.2"/>` +
          `<path d="M 74 ${26 - heatShift} Q 71 ${21 - heatShift} 74 ${16 - heatShift} Q 77 ${11 - heatShift} 74 ${6 - heatShift}" fill="none" stroke="#f97316" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>` +
          `<path d="M 100 ${23 + heatShift * 0.6} Q 103 ${18 + heatShift * 0.6} 100 ${13 + heatShift * 0.6} Q 97 ${8 + heatShift * 0.6} 100 ${3 + heatShift * 0.6}" fill="none" stroke="#f97316" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/>` +
          `<path d="M 125 ${26 - heatShift} Q 122 ${21 - heatShift} 125 ${16 - heatShift} Q 128 ${11 - heatShift} 125 ${6 - heatShift}" fill="none" stroke="#f97316" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>`;
      } else if (stateKey === 'cooked') {
        // Frantic panic shake
        const panic = [
          [-2.6, -2.5, -3.5],
          [2.6, -4.5, 3.5],
          [-2.2, -1.5, -2.5],
          [2.2, -3.5, 2.5]
        ][frameIdx];
        bodyTransform = `translate(${panic[0]}, ${panic[1]}) rotate(${panic[2]} 100 100)`;

        // Flailing arms raised in panic
        const arms = [
          { l: 'M 56 88 Q 37 74 34 56', lh: [34, 55], r: 'M 144 88 Q 163 74 166 56', rh: [166, 55] },
          { l: 'M 56 88 Q 34 84 30 68', lh: [30, 67], r: 'M 144 88 Q 166 84 170 68', rh: [170, 67] },
          { l: 'M 56 88 Q 38 70 37 52', lh: [37, 51], r: 'M 144 88 Q 162 70 163 52', rh: [163, 51] },
          { l: 'M 56 88 Q 35 80 32 63', lh: [32, 62], r: 'M 144 88 Q 165 80 168 63', rh: [168, 62] }
        ][frameIdx];

        leftArm = `<path d="${arms.l}" fill="none" stroke="${c.limb}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${arms.lh[0]}" cy="${arms.lh[1]}" r="3.6" fill="${c.limb}"/>`;
        rightArm = `<path d="${arms.r}" fill="none" stroke="${c.limb}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${arms.rh[0]}" cy="${arms.rh[1]}" r="3.6" fill="${c.limb}"/>`;

        // Scrambling running legs
        const legs = [
          { l: 'M 85 144 L 81 172 L 74 172', r: 'M 116 144 L 120 176 L 127 176' },
          { l: 'M 85 144 L 87 176 L 80 176', r: 'M 116 144 L 114 171 L 121 171' },
          { l: 'M 85 144 L 80 173 L 73 173', r: 'M 116 144 L 121 175 L 128 175' },
          { l: 'M 85 144 L 86 175 L 79 175', r: 'M 116 144 L 115 172 L 122 172' }
        ][frameIdx];

        leftLeg = `<path d="${legs.l}" fill="none" stroke="${c.limb}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
        rightLeg = `<path d="${legs.r}" fill="none" stroke="${c.limb}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;

        // High-contrast white X eyes + screaming O mouth on charred bread
        const mouthR = [6.5, 7.5, 6.0, 7.2][frameIdx];
        faceMarkup =
          `<path d="M 71 90 L 80 99 M 80 90 L 71 99" stroke="#f8fafc" stroke-width="2.6" stroke-linecap="round"/>` +
          `<path d="M 120 90 L 129 99 M 129 90 L 120 99" stroke="#f8fafc" stroke-width="2.6" stroke-linecap="round"/>` +
          `<ellipse cx="100" cy="112" rx="6" ry="${mouthR}" fill="#ef4444" stroke="#f8fafc" stroke-width="2.2"/>`;

        // Rising smoke clouds + glowing orange embers
        const smokeOffset = frameIdx * 3.5;
        fxMarkup =
          `<circle cx="${76 - frameIdx}" cy="${24 - smokeOffset}" r="${5.5 + (frameIdx % 2)}" fill="#71717a" opacity="0.65"/>` +
          `<circle cx="${102 + frameIdx}" cy="${20 - smokeOffset}" r="${6.5 - (frameIdx % 2)}" fill="#52525b" opacity="0.7"/>` +
          `<circle cx="${126 - frameIdx * 0.5}" cy="${25 - smokeOffset}" r="5" fill="#71717a" opacity="0.6"/>` +
          `<circle cx="67" cy="${68 - frameIdx * 2}" r="2.2" fill="#f97316"/>` +
          `<circle cx="134" cy="${76 - ((frameIdx + 2) % 4) * 2}" r="2.4" fill="#fb923c"/>`;
      } else {
        // State 4: "Over-Clicked & Dizzy" — Swirly counter-rotating spiral eyes, wobbly sway & stars
        const wobble = [
          [-3.2, -1.5, -5.5],
          [0, -3.5, 0],
          [3.2, -1.5, 5.5],
          [0, 1.5, -1.5]
        ][frameIdx];
        bodyTransform = `translate(${wobble[0]}, ${wobble[1]}) rotate(${wobble[2]} 100 105)`;

        // Limp swaying noodle arms
        const arms = [
          { l: 'M 56 92 Q 39 89 37 108', lh: [37, 109], r: 'M 144 92 Q 161 105 157 123', rh: [157, 124] },
          { l: 'M 56 92 Q 42 106 46 124', lh: [46, 125], r: 'M 144 92 Q 158 106 154 124', rh: [154, 125] },
          { l: 'M 56 92 Q 39 105 43 123', lh: [43, 124], r: 'M 144 92 Q 161 89 163 108', rh: [163, 109] },
          { l: 'M 56 92 Q 44 99 44 119', lh: [44, 120], r: 'M 144 92 Q 156 99 156 119', rh: [156, 120] }
        ][frameIdx];

        leftArm = `<path d="${arms.l}" fill="none" stroke="${c.limb}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${arms.lh[0]}" cy="${arms.lh[1]}" r="3.6" fill="${c.limb}"/>`;
        rightArm = `<path d="${arms.r}" fill="none" stroke="${c.limb}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${arms.rh[0]}" cy="${arms.rh[1]}" r="3.6" fill="${c.limb}"/>`;

        // Wobbly knock-kneed legs
        const legs = [
          { l: 'M 85 144 Q 89 160 85 175 L 78 175', r: 'M 116 144 Q 112 160 116 175 L 123 175' },
          { l: 'M 85 144 Q 82 160 85 175 L 78 175', r: 'M 116 144 Q 119 160 116 175 L 123 175' },
          { l: 'M 85 144 Q 88 160 85 175 L 78 175', r: 'M 116 144 Q 113 160 116 175 L 123 175' },
          { l: 'M 85 144 Q 84 160 85 175 L 78 175', r: 'M 116 144 Q 117 160 116 175 L 123 175' }
        ][frameIdx];

        leftLeg = `<path d="${legs.l}" fill="none" stroke="${c.limb}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
        rightLeg = `<path d="${legs.r}" fill="none" stroke="${c.limb}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;

        // Counter-rotating swirly spiral eyes
        const leftSwirl = renderSwirlEye(76, 95, frameIdx * 90, c.limb);
        const rightSwirl = renderSwirlEye(124, 95, -frameIdx * 90 + 45, c.limb);

        const dazedMouth = [
          `<path d="M 91 110 Q 95.5 106 100 110 Q 104.5 114 109 110" fill="none" stroke="${c.limb}" stroke-width="3.2" stroke-linecap="round"/>`,
          `<ellipse cx="100" cy="111" rx="5.5" ry="4.2" fill="none" stroke="${c.limb}" stroke-width="3"/>`,
          `<path d="M 91 110 Q 95.5 114 100 110 Q 104.5 106 109 110" fill="none" stroke="${c.limb}" stroke-width="3.2" stroke-linecap="round"/>`,
          `<ellipse cx="100" cy="111" rx="4.5" ry="3.5" fill="none" stroke="${c.limb}" stroke-width="3"/>`
        ][frameIdx];

        faceMarkup = `${leftSwirl}${rightSwirl}${dazedMouth}`;

        // Orbiting halo & twinkling stars
        const stars = [
          { s1: [70, 20], s2: [100, 12], s3: [130, 20] },
          { s1: [82, 14], s2: [118, 15], s3: [122, 25] },
          { s1: [100, 12], s2: [130, 20], s3: [70, 20] },
          { s1: [118, 15], s2: [78, 25], s3: [82, 14] }
        ][frameIdx];

        fxMarkup =
          `<ellipse cx="100" cy="19" rx="34" ry="7" fill="none" stroke="#a855f7" stroke-width="1.6" stroke-dasharray="6 4" opacity="0.75"/>` +
          `<path d="M ${stars.s1[0]} ${stars.s1[1] - 4.5} L ${stars.s1[0] + 1.4} ${stars.s1[1] - 1.4} L ${stars.s1[0] + 4.5} ${stars.s1[1]} L ${stars.s1[0] + 1.4} ${stars.s1[1] + 1.4} L ${stars.s1[0]} ${stars.s1[1] + 4.5} L ${stars.s1[0] - 1.4} ${stars.s1[1] + 1.4} L ${stars.s1[0] - 4.5} ${stars.s1[1]} L ${stars.s1[0] - 1.4} ${stars.s1[1] - 1.4} Z" fill="#facc15" stroke="#ca8a04" stroke-width="0.9"/>` +
          `<path d="M ${stars.s2[0]} ${stars.s2[1] - 4} L ${stars.s2[0] + 1.2} ${stars.s2[1] - 1.2} L ${stars.s2[0] + 4} ${stars.s2[1]} L ${stars.s2[0] + 1.2} ${stars.s2[1] + 1.2} L ${stars.s2[0]} ${stars.s2[1] + 4} L ${stars.s2[0] - 1.2} ${stars.s2[1] + 1.2} L ${stars.s2[0] - 4} ${stars.s2[1]} L ${stars.s2[0] - 1.2} ${stars.s2[1] - 1.2} Z" fill="#c084fc" stroke="#7e22ce" stroke-width="0.9"/>` +
          `<circle cx="${stars.s3[0]}" cy="${stars.s3[1]}" r="2.4" fill="#f472b6"/>`;
      }

      // Crumb texture pores & toasted center shading
      const crumbDetails =
        `<ellipse cx="100" cy="96" rx="34" ry="37" fill="${c.toastShade}" opacity="${c.toastShadeOpacity}"/>` +
        `<circle cx="72" cy="64" r="1.6" fill="${c.crumbDot}" opacity="0.5"/>` +
        `<circle cx="126" cy="68" r="1.8" fill="${c.crumbDot}" opacity="0.5"/>` +
        `<circle cx="84" cy="124" r="1.5" fill="${c.crumbDot}" opacity="0.5"/>` +
        `<circle cx="118" cy="122" r="1.7" fill="${c.crumbDot}" opacity="0.5"/>` +
        `<circle cx="101" cy="56" r="1.4" fill="${c.crumbDot}" opacity="0.45"/>`;

      return (
        `<g transform="${bodyTransform}">` +
          leftLeg +
          rightLeg +
          leftArm +
          rightArm +
          `<path d="${breadOuterPath}" fill="${c.crustInner}" stroke="${c.crustOuter}" stroke-width="4" stroke-linejoin="round"/>` +
          `<path d="${breadInnerPath}" fill="url(#${gradId})"/>` +
          crumbDetails +
          faceMarkup +
        `</g>` +
        fxMarkup
      );
    }
