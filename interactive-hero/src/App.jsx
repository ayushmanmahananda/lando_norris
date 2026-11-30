import { useEffect } from "react";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import "./styles/app.css";
import "./styles/hero.css";
import "./styles/background.css";

export default function App() {
  useEffect(() => {
    // Lenis is deliberately kept light: only initialize on larger screens.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lenis;
    import("lenis").then(({ default: Lenis }) => {
      lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
      let rafId;
      const raf = (time) => { lenis?.raf(time); rafId = requestAnimationFrame(raf); };
      rafId = requestAnimationFrame(raf);
      return () => cancelAnimationFrame(rafId);
    });
    return () => lenis?.destroy();
  }, []);

  return <main className="site-shell"><Navbar /><Hero /></main>;
}