import { useEffect, useRef } from "react";

export default function TopographicBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });

    let width = window.innerWidth;
    let height = window.innerHeight;
    let frameId = 0;

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener("resize", onResize);
    onResize();

    // Matches the exact band boundaries in HelmetReveal's WebGL shader
    const levels = [-1.05, -0.7, -0.35, 0.0, 0.35, 0.7, 1.05];

    const drawContours = (t) => {
      ctx.clearRect(0, 0, width, height);

      const step = 20;
      const cols = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;
      const grid = new Float32Array(cols * rows);

      const t1 = t * 0.35;
      const t2 = t * 0.25;
      const t3 = t * 0.45;
      const t4 = t * 0.3;

      for (let r = 0; r < rows; r++) {
        const y = r * step;
        const ny = y * 0.0026;
        const cosNy2 = Math.cos(ny * 2.0 - t2);
        const ny32 = ny * 3.2;
        const ny60 = ny * 6.0;

        for (let c = 0; c < cols; c++) {
          const x = c * step;
          const nx = x * 0.0026;

          grid[r * cols + c] =
            Math.sin(nx * 2.2 + t1) * cosNy2 +
            0.55 * Math.sin(nx * 4.5 - ny32 + t3) +
            0.25 * Math.cos(nx * 7.2 + ny60 - t4);
        }
      }

      ctx.beginPath();
      ctx.strokeStyle = "rgba(40, 44, 32, 0.14)";
      ctx.lineWidth = 1;

      for (let r = 0; r < rows - 1; r++) {
        const y0 = r * step;
        const rowOffset = r * cols;
        const nextRowOffset = (r + 1) * cols;

        for (let c = 0; c < cols - 1; c++) {
          const v0 = grid[rowOffset + c];
          const v1 = grid[rowOffset + c + 1];
          const v2 = grid[nextRowOffset + c + 1];
          const v3 = grid[nextRowOffset + c];

          const minV = Math.min(v0, v1, v2, v3);
          const maxV = Math.max(v0, v1, v2, v3);
          const x0 = c * step;

          for (let idx = 0; idx < levels.length; idx++) {
            const level = levels[idx];
            if (level < minV || level > maxV) continue;

            let state = 0;
            if (v0 > level) state |= 1;
            if (v1 > level) state |= 2;
            if (v2 > level) state |= 4;
            if (v3 > level) state |= 8;
            if (state === 0 || state === 15) continue;

            const tx = x0 + ((level - v0) / (v1 - v0 + 1e-6)) * step;
            const ry = y0 + ((level - v1) / (v2 - v1 + 1e-6)) * step;
            const bx = x0 + ((level - v3) / (v2 - v3 + 1e-6)) * step;
            const ly = y0 + ((level - v0) / (v3 - v0 + 1e-6)) * step;

            switch (state) {
              case 1:
              case 14:
                ctx.moveTo(x0, ly);
                ctx.lineTo(tx, y0);
                break;
              case 2:
              case 13:
                ctx.moveTo(tx, y0);
                ctx.lineTo(x0 + step, ry);
                break;
              case 3:
              case 12:
                ctx.moveTo(x0, ly);
                ctx.lineTo(x0 + step, ry);
                break;
              case 4:
              case 11:
                ctx.moveTo(x0 + step, ry);
                ctx.lineTo(bx, y0 + step);
                break;
              case 5:
                ctx.moveTo(x0, ly);
                ctx.lineTo(tx, y0);
                ctx.moveTo(x0 + step, ry);
                ctx.lineTo(bx, y0 + step);
                break;
              case 6:
              case 9:
                ctx.moveTo(tx, y0);
                ctx.lineTo(bx, y0 + step);
                break;
              case 7:
              case 8:
                ctx.moveTo(x0, ly);
                ctx.lineTo(bx, y0 + step);
                break;
              case 10:
                ctx.moveTo(tx, y0);
                ctx.lineTo(x0 + step, ry);
                ctx.moveTo(x0, ly);
                ctx.lineTo(bx, y0 + step);
                break;
            }
          }
        }
      }
      ctx.stroke();
    };

    const render = (now) => {
      drawContours(now * 0.001);
      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="topo-canvas" aria-hidden="true" />;
}