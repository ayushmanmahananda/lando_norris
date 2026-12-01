import { useEffect, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import Loader from "./components/Loader.jsx";
import "./styles/app.css";
import "./styles/hero.css";
import "./styles/background.css";

export default function App() {
  const [loadProgress, setLoadProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lenis;
    import("lenis").then(({ default: Lenis }) => {
      lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
      let rafId;
      const raf = (time) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
      return () => cancelAnimationFrame(rafId);
    });
    return () => lenis?.destroy();
  }, []);

  return (
    <main className="site-shell">
      <Loader progress={loadProgress} isReady={isReady} />
      <Navbar />
      <Hero
        onProgress={setLoadProgress}
        onReady={() => setIsReady(true)}
      />
    </main>
  );
}