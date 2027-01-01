import { useRef, useEffect } from 'react';
import { createSculpture } from './renderSculpture';
export default function Sculpture() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const area = ref.current!;
    const canvas = area.querySelector('canvas')!,
      bloom = area.querySelector<HTMLElement>('#bloom')!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let renderer: ReturnType<typeof createSculpture> | undefined;
    let id = 0,
      elapsed = 0,
      last = 0,
      visible = false,
      x = 0,
      y = 0,
      dx = 0,
      dy = 0;
    function resize() {
      const size = Math.min(
        1152,
        Math.ceil(canvas.clientWidth * Math.min(devicePixelRatio, 1.5)),
      );
      if (size && size !== canvas.width) {
        canvas.width = canvas.height = size;
        canvas.getContext('webgl2')?.viewport(0, 0, size, size);
      }
    }
    function frame(time: number) {
      if (!renderer) return;
      id = requestAnimationFrame(frame);
      if (time - last < 22) return;
      elapsed += Math.min(time - last, 100) / 1000;
      last = time;
      x += (dx - x) * 0.13;
      y += (dy - y) * 0.13;
      const hue = renderer.draw(elapsed, x, y);
      bloom.style.filter =
        'blur(5.6cqw) saturate(145%) hue-rotate(' + Math.round(hue) + 'deg)';
    }
    function sync() {
      cancelAnimationFrame(id);
      const active = visible && !document.hidden && !motion.matches;
      area.classList.toggle('inert', !active);
      if (!active) {
        if (motion.matches) {
          area.classList.remove('gpu');
          bloom.style.filter = '';
        }
        return;
      }
      if (!renderer) {
        const gl = canvas.getContext('webgl2', {
          alpha: true,
          antialias: true,
          powerPreference: 'low-power',
        });
        if (!gl || gl.isContextLost()) return;
        try {
          renderer = createSculpture(gl);
        } catch {
          return;
        }
      }
      resize();
      area.classList.add('gpu');
      last = performance.now() - 40;
      frame(performance.now());
    }
    function lost(e: Event) {
      e.preventDefault();
      cancelAnimationFrame(id);
      renderer = undefined;
      area.classList.remove('gpu');
    }
    function move(e: PointerEvent) {
      const rect = area.getBoundingClientRect();
      dx = (e.clientX - rect.left) / rect.width - 0.5;
      dy = (e.clientY - rect.top) / rect.height - 0.5;
    }
    function reset() {
      dx = dy = 0;
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(area);
    const abort = new AbortController(),
      options = { signal: abort.signal };
    canvas.addEventListener('webglcontextlost', lost, options);
    canvas.addEventListener('webglcontextrestored', sync, options);
    motion.addEventListener('change', sync, options);
    window.addEventListener('resize', sync, options);
    document.addEventListener('visibilitychange', sync, options);
    area.addEventListener('pointermove', move, options);
    area.addEventListener('pointerleave', reset, options);
    area.addEventListener('pointerup', reset, options);
    area.addEventListener('pointercancel', reset, options);
    return () => {
      cancelAnimationFrame(id);
      observer.disconnect();
      abort.abort();
      renderer?.dispose();
    };
  }, []);
  return (
    <div ref={ref} className="space" aria-hidden="true">
      <div className="sc">
        <div className="float">
          {['bloom', 'rear', 'focus'].map((id) => (
            <img id={id} key={id} src="/sculpture.webp" alt="" />
          ))}
          <canvas id="gl" />
          <img src="/sculpture.webp" alt="" id="haze" />
        </div>
      </div>
    </div>
  );
}
