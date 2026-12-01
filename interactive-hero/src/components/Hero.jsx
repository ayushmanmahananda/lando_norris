import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import TopographicBackground from "./TopographicBackground.jsx";
import HelmetReveal from "./HelmetReveal.jsx";

export default function Hero({ onProgress, onReady }) {
  const heroRef = useRef(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".portrait-wrap", { opacity: 0, y: 45, scale: 0.97, duration: 1.15, ease: "power3.out" });
      gsap.from(".hero-copy > *", { opacity: 0, y: 18, duration: 0.8, stagger: 0.12, delay: 0.25, ease: "power2.out" });
      gsap.to(".organic-one", { x: 28, y: -18, rotate: 8, duration: 12, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".organic-two", { x: -24, y: 20, rotate: -7, duration: 15, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".contours-a", { x: -35, y: 14, duration: 24, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".contours-b", { x: 25, y: -16, duration: 29, repeat: -1, yoyo: true, ease: "sine.inOut" });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  return (
    <section className="hero" ref={heroRef}>
      <TopographicBackground />
      <div className="hero-copy">
        <p className="eyebrow">A PERSONAL DIGITAL EXPERIENCE</p>
        <h1>BUILT TO<br/><em>STAND OUT.</em></h1>
        <p className="hero-description">A little motion. A little personality.<br/>A whole lot of character.</p>
      </div>
      <div className="hero-number">01 <span>/ 04</span></div>
      <HelmetReveal />
      <a className="side-card" href="#discover">
        <span className="side-card-label">UP NEXT</span>
        <span className="track-icon">〰</span>
        <span className="side-card-title">THE JOURNEY</span>
        <span className="side-card-foot">SCROLL TO EXPLORE ↘</span>
      </a>
      <div className="bottom-note">INTERACTIVE PORTRAIT STUDY — 2026</div>
      <HelmetReveal onProgress={onProgress} onReady={onReady} />
    </section>
  );
}