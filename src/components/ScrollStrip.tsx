'use client';

import { useEffect, useRef } from 'react';

/**
 * One line of images bleeding off the right edge. On desktop the strip pins
 * while the page scrolls and the vertical scroll moves it sideways; on touch
 * sizes, or with reduced motion, it stays a plain swipeable row.
 */
export default function ScrollStrip({ children, label, wide, large, tall }: { children: React.ReactNode; label: string; wide?: boolean; large?: boolean; tall?: boolean }) {
  const outer = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const o = outer.current, p = pin.current, t = track.current;
    if (!o || !p || !t) return;
    const mq = matchMedia('(min-width: 861px) and (prefers-reduced-motion: no-preference)');
    let travel = 0, top = 0, raf = 0;

    const draw = () => {
      raf = 0;
      if (!travel) return;
      const x = Math.min(Math.max(top - o.getBoundingClientRect().top, 0), travel);
      t.style.transform = `translate3d(${-x}px, 0, 0)`;
    };
    const onScroll = () => { raf ||= requestAnimationFrame(draw); };
    const measure = () => {
      travel = mq.matches ? Math.max(t.scrollWidth - p.clientWidth, 0) : 0;
      o.classList.toggle('is-pinned', travel > 0);
      if (travel) {
        p.scrollLeft = 0;
        top = Math.max((innerHeight - p.offsetHeight) / 2, 0);
        p.style.top = `${top}px`;
        o.style.height = `${p.offsetHeight + travel}px`;
      } else {
        o.style.height = p.style.top = t.style.transform = '';
      }
      draw();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(p);
    ro.observe(t);
    mq.addEventListener('change', measure);
    addEventListener('resize', measure);
    addEventListener('scroll', onScroll, { passive: true });
    return () => {
      ro.disconnect();
      mq.removeEventListener('change', measure);
      removeEventListener('resize', measure);
      removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={outer} className={`strip ${large ? 'is-large' : tall ? 'is-tall' : wide ? 'is-wide' : ''}`}>
      <div ref={pin} className="strip-pin" role="group" aria-label={label}>
        <div ref={track} className="strip-track">{children}</div>
      </div>
    </div>
  );
}
