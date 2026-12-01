import { useEffect, useState } from "react";
import "./Loader.css";

export default function Loader({ progress = 0, isReady = false }) {
  const [displayProgress, setDisplayProgress] = useState(0);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let raf;
    const tick = () => {
      setDisplayProgress((prev) => {
        const diff = progress - prev;
        if (Math.abs(diff) < 0.5) return progress;
        return prev + diff * 0.18;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  useEffect(() => {
    if (!isReady) return;
    const timer = setTimeout(() => setHidden(true), 850);
    return () => clearTimeout(timer);
  }, [isReady]);

  if (hidden) return null;

  const formatted = String(Math.round(displayProgress)).padStart(3, "0");

  return (
    <div className={`site-loader ${isReady ? "site-loader--exit" : ""}`}>
      <div className="site-loader__top">
        <span className="site-loader__tag">INITIALIZING TELEMETRY // 2026</span>
        <span className="site-loader__status">
          {isReady ? "SYSTEM READY" : "LOADING ASSETS"}
        </span>
      </div>

      <div className="site-loader__center">
        <div className="site-loader__count">
          {formatted}
          <span className="site-loader__percent">%</span>
        </div>
        <div className="site-loader__bar-track">
          <div
            className="site-loader__bar-fill"
            style={{ transform: `scaleX(${displayProgress / 100})` }}
          />
        </div>
      </div>

      <div className="site-loader__bottom">
        <span>WEBGL2 SHADER PIPELINE</span>
        <span>01 / 04</span>
      </div>
    </div>
  );
}