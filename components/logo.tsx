/**
 * The Beyond Code Academy logo. The files in public/brand are made by scripts/brand.mjs (npm run brand):
 * the lime arrow points up into the tangerine square, and the lettering is drawn on the
 * Beyond Code 2027 letter grid. Use "dark" on dark backgrounds.
 */
export function AcademyLogo({ className = 'h-10 w-auto', dark = false }: { className?: string; dark?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={dark ? '/brand/academy-logo-dark.svg' : '/brand/academy-logo.svg'} alt="Beyond Code Academy" width={238} height={42} className={className} />;
}
/** The logo's square "O", filling as a course is finished. */
export function SquareProgress({ percent, size = 72, className = '' }: { percent: number; size?: number; className?: string }) {
  return (
    <span className={`relative inline-grid shrink-0 place-items-center ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0" aria-hidden="true" fill="none" strokeWidth="13">
        <path d="M50 7H93V93H7V7Z" stroke="#dedcd6" />
        {percent > 0 && <path d="M50 7H93V93H7V7Z" stroke={percent >= 100 ? '#94CD01' : '#FF4733'} pathLength={100} strokeDasharray={`${percent} 100`} />}
      </svg>
      <span className="text-sm font-extrabold tabular-nums">{percent}%</span>
    </span>
  );
}
