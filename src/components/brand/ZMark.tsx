import React from 'react';

/**
 * The striped Z — a vector copy of z_building_mobile's `ZMarkPainter` (lib/widgets/common.dart), same
 * geometry (logo units 387.2 × 472). One even-odd path: the stripes are holes, so the mark works on any
 * background. Brand green `#43DE79` by default; `mono` draws it in white for dark surfaces.
 */
const Z_PATH =
  'M17 0L386.65 0L189.26 354L365 354L365 472L-0.04 472L197.35 118L17 118Z' +
  'M36.5 19.5L252.28 19.5L246.14 30.5L36.5 30.5ZM178.39 373.5L345.5 373.5L345.5 384.5L172.25 384.5Z' +
  'M274.68 19.5L285.98 19.5L44.54 452.5L33.24 452.5ZM36.5 53.5L233.32 53.5L227.18 64.5L36.5 64.5Z' +
  'M159.43 407.5L345.5 407.5L345.5 418.5L153.29 418.5ZM308.38 19.5L319.68 19.5L78.24 452.5L66.94 452.5Z' +
  'M36.5 87.5L214.36 87.5L208.23 98.5L36.5 98.5ZM140.47 441.5L345.5 441.5L345.5 452.5L134.34 452.5Z' +
  'M342.08 19.5L353.38 19.5L111.94 452.5L100.64 452.5Z';

/** Width / height of the mark. */
export const Z_ASPECT = 387.2 / 472;

/** The mark alone; `size` is its height. */
export const ZMark: React.FC<{ size?: number; mono?: boolean; color?: string; className?: string }> = ({
  size = 32,
  mono = false,
  color,
  className,
}) => (
  <svg
    width={Math.round(size * Z_ASPECT * 10) / 10}
    height={size}
    viewBox="0 0 387.2 472"
    className={className}
    role="img"
    aria-label="Z"
    style={{ flexShrink: 0, overflow: 'visible' }}
  >
    <path d={Z_PATH} fillRule="evenodd" fill={mono ? '#ffffff' : (color ?? 'var(--z-brand, #43DE79)')} />
  </svg>
);

/**
 * The lockup, like the app's `ZLogo`. Default: mark | divider | "BUILDING / CONNECTIONS" (+ an optional
 * caption under it). `stacked`: mark with the wide-tracked "BUILDING / CONNECTIONS" below it (splash style).
 * The lockup is always laid out left-to-right, in Arabic too, like the brand board.
 */
export const ZLogo: React.FC<{ size?: number; caption?: string; onDark?: boolean; stacked?: boolean; className?: string }> = ({
  size = 40,
  caption,
  onDark = false,
  stacked = false,
  className,
}) => {
  const cls = `z-logo${stacked ? ' z-logo--stacked' : ''}${onDark ? ' z-logo--on-dark' : ''}${className ? ` ${className}` : ''}`;
  if (stacked) {
    return (
      <span className={cls} dir="ltr">
        <ZMark size={size} mono={onDark} />
        <span className="z-logo__tagline" style={{ fontSize: size * 0.17, letterSpacing: size * 0.05, marginTop: size * 0.16 }}>
          <span>BUILDING</span>
          <span>CONNECTIONS</span>
        </span>
      </span>
    );
  }
  return (
    <span className={cls} dir="ltr" style={{ gap: size * 0.2 }}>
      <ZMark size={size} mono={onDark} />
      <span className="z-logo__divider" style={{ height: size * 0.9 }} />
      <span className="z-logo__text">
        <span className="z-logo__word" style={{ fontSize: size * 0.27 }}>
          BUILDING
        </span>
        <span className="z-logo__word" style={{ fontSize: size * 0.27 }}>
          CONNECTIONS
        </span>
        {caption && (
          <span className="z-logo__caption" dir="auto">
            {caption}
          </span>
        )}
      </span>
    </span>
  );
};
