'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Motion C — reveal Search / Quote / Order once when the section enters view.
 * Adds `home-steps-in` for staggered CSS; reduced-motion stays instant via CSS.
 */
export function HomeSteps({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Without JS the steps stay visible; only hide once we can stagger.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('home-steps-in');
      return;
    }

    el.classList.add('home-steps-pending');

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        el.classList.remove('home-steps-pending');
        el.classList.add('home-steps-in');
        observer.disconnect();
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <ol ref={ref} className="home-steps grid gap-3 md:grid-cols-3">
      {children}
    </ol>
  );
}
