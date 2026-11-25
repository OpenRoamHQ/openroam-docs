import { cn } from '@/lib/cn';

type LogoProps = {
  className?: string;
  /** Height in rem-friendly CSS, default matches the nav. */
  heightClassName?: string;
};

/**
 * OpenRoam lockup. Color-on-dark for dark surfaces, ink for light.
 * Do not recolour or stretch the mark.
 */
export function Logo({ className, heightClassName = 'h-6' }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static brand SVG from /public */}
      <img
        src="/brand/lockup-color-on-dark.svg"
        alt="OpenRoam"
        className={cn('hidden w-auto dark:block', heightClassName)}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- static brand SVG from /public */}
      <img
        src="/brand/lockup-ink.svg"
        alt="OpenRoam"
        className={cn('block w-auto dark:hidden', heightClassName)}
      />
    </span>
  );
}

export function Symbol({ className, heightClassName = 'size-5' }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static brand SVG from /public */}
      <img
        src="/brand/symbol-lime.svg"
        alt=""
        aria-hidden
        className={cn('hidden w-auto dark:block', heightClassName)}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- static brand SVG from /public */}
      <img
        src="/brand/symbol-ink.svg"
        alt=""
        aria-hidden
        className={cn('block w-auto dark:hidden', heightClassName)}
      />
    </span>
  );
}
