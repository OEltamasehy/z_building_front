import React, { useId } from 'react';
import { useTranslation } from '@/hooks/useTranslation';

/**
 * The Z mark — a vector copy of z_building_mobile's `ZMarkPainter` (lib/widgets/common.dart):
 * red ribbon Z with a black tick, same coordinates and gradients, so the dashboard and the app
 * share one logo. `mono` draws it in white for dark surfaces.
 */
export const ZMark: React.FC<{ size?: number; mono?: boolean; className?: string }> = ({ size = 32, mono = false, className }) => {
  const id = useId().replace(/:/g, '');
  const dark = mono ? '#ffffff' : '#9E1720';
  const mid = mono ? '#ffffff' : '#D7262F';
  const light = mono ? 'rgba(255,255,255,0.85)' : '#F0414A';
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} role="img" aria-label="Z" style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="100" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`${id}-bottom`} x1="0" y1="0" x2="100" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={dark} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      <path d="M4 24H94L88 40H4Z" fill={`url(#${id}-top)`} />
      <path d="M70 40H90L36 82H14Z" fill={light} />
      <path d="M14 82H94V98H8Z" fill={`url(#${id}-bottom)`} />
      <path d="M66 14L88 0L86 21Z" fill={mono ? '#ffffff' : 'var(--z-mark-tick, #111111)'} />
    </svg>
  );
};

/** Mark + wordmark ("زِد" / "Z") + an optional caption, like the app's `ZLogo`. */
export const ZLogo: React.FC<{ size?: number; caption?: string; onDark?: boolean; className?: string }> = ({
  size = 34,
  caption,
  onDark = false,
  className,
}) => {
  const { language } = useTranslation();
  return (
    <span className={`z-logo${onDark ? ' z-logo--on-dark' : ''}${className ? ` ${className}` : ''}`}>
      <ZMark size={size} mono={onDark} />
      <span className="z-logo__text">
        <span className="z-logo__word" style={{ fontSize: size * 0.62 }}>
          {language === 'ar' ? 'زِد' : 'Z'}
        </span>
        {caption && <span className="z-logo__caption">{caption}</span>}
      </span>
    </span>
  );
};
