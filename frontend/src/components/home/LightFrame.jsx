import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

/** The same frame photographed off and on. Switches itself on once when it scrolls into view. */
export default function LightFrame() {
  const [on, setOn] = useState(false);
  const touched = useRef(false);
  const photo = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let timer;
    const io = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (!entry.isIntersecting) return;
      timer = window.setTimeout(() => {
        if (!touched.current) setOn(true);
        io.disconnect();
      }, 1100);
    }, { threshold: 0.6 });
    io.observe(photo.current);
    return () => { window.clearTimeout(timer); io.disconnect(); };
  }, []);

  return (
    <section className={`s-light${on ? ' is-on' : ''}`}>
      <div className="s-wrap s-section s-light__grid">
        <div className="s-light__photo" ref={photo}>
          <img src="/photos/home/frame-off.webp" width="672" height="896" loading="lazy" alt="A wooden photo frame showing one person and the words Lost in the dark" />
          <img src="/photos/home/frame-on.webp" width="672" height="896" loading="lazy" alt="" />
        </div>
        <div className="s-light__copy">
          <h2 className="s-display">Switch it on and the rest of the picture appears</h2>
          <p className="s-lede">By day it shows one person. Lit from behind, it shows two. We make each frame from a photo and message you send us.</p>
          <button type="button" role="switch" aria-checked={on} className="s-switch" onClick={() => { touched.current = true; setOn((v) => !v); }}>
            <span className="s-switch__track" aria-hidden />
            Frame light
          </button>
          <Link to="/products/frames" className="s-link">See all frames</Link>
        </div>
      </div>
    </section>
  );
}
