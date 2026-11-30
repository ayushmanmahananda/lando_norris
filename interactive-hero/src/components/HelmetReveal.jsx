import { useEffect, useRef } from "react";

const PORTRAIT = "/images/portrait.png";
const HELMET = "/images/helmet.png";

const VIEWBOX_WIDTH = 800;
const VIEWBOX_HEIGHT = 1066;

export default function HelmetReveal() {
  const wrapRef = useRef(null);
  const positionRef = useRef(null);
  const scaleRef = useRef(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const container = wrapRef.current;
    const positionGroup = positionRef.current;
    const scaleGroup = scaleRef.current;
    if (!container || !positionGroup || !scaleGroup) return;

    const state = {
      x: VIEWBOX_WIDTH / 2,
      y: VIEWBOX_HEIGHT / 2,
      targetX: VIEWBOX_WIDTH / 2,
      targetY: VIEWBOX_HEIGHT / 2,
      targetOpacity: 0,
      opacity: 0,
    };

    const desiredBlobSize = 300;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      // SVG uses xMidYMax meet, so calculate its real content box.
      const unit = Math.min(rect.width / VIEWBOX_WIDTH, rect.height / VIEWBOX_HEIGHT);
      const renderedWidth = VIEWBOX_WIDTH * unit;
      const renderedHeight = VIEWBOX_HEIGHT * unit;
      const offsetX = (rect.width - renderedWidth) / 2;
      const offsetY = rect.height - renderedHeight;

      container.dataset.svgUnit = String(unit);
      container.dataset.svgOffsetX = String(offsetX);
      container.dataset.svgOffsetY = String(offsetY);

      // The blob path is about 400 SVG units wide; keep it near 300 CSS pixels.
      const scale = (desiredBlobSize / 400) / unit;
      scaleGroup.style.transform = `scale(${scale})`;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    const onPointerMove = (event) => {
      const rect = container.getBoundingClientRect();
      const unit = Number(container.dataset.svgUnit || 1);
      const offsetX = Number(container.dataset.svgOffsetX || 0);
      const offsetY = Number(container.dataset.svgOffsetY || 0);

      const localX = event.clientX - rect.left - offsetX;
      const localY = event.clientY - rect.top - offsetY;

      state.targetX = Math.max(0, Math.min(VIEWBOX_WIDTH, localX / unit));
      state.targetY = Math.max(0, Math.min(VIEWBOX_HEIGHT, localY / unit));
      state.targetOpacity = 1;
    };

    const onPointerLeave = () => {
      state.targetOpacity = 0;
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);

    const animate = () => {
      // Lerp gives the blob a soft, delayed follow instead of snapping to the cursor.
      state.x += (state.targetX - state.x) * 0.085;
      state.y += (state.targetY - state.y) * 0.085;
      state.opacity += (state.targetOpacity - state.opacity) * 0.14;

      positionGroup.setAttribute(
        "transform",
        `translate(${state.x.toFixed(2)}, ${state.y.toFixed(2)})`
      );
      positionGroup.style.opacity = String(state.opacity);

      frameRef.current = requestAnimationFrame(animate);
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameRef.current);
      observer.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div className="portrait-wrap" ref={wrapRef}>
      <img
        src={PORTRAIT}
        className="portrait-image"
        alt="Portrait"
        draggable="false"
      />

      <svg
        className="blob-reveal-svg"
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        preserveAspectRatio="xMidYMax meet"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter id="helmetBlobBlur" x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" />
          </filter>

          <mask
            id="helmetBlobMask"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={VIEWBOX_WIDTH}
            height={VIEWBOX_HEIGHT}
          >
            <rect width={VIEWBOX_WIDTH} height={VIEWBOX_HEIGHT} fill="black" />

            <g
              ref={positionRef}
              className="blob-position"
              transform={`translate(${VIEWBOX_WIDTH / 2}, ${VIEWBOX_HEIGHT / 2})`}
              opacity="0"
            >
              <g ref={scaleRef} className="blob-size">
                <g className="blob-rotation">
                  <path
                    className="blob-path"
                    fill="white"
                    filter="url(#helmetBlobBlur)"
                    d="M120,-157.6C152.7,-141.5,174.3,-102.6,194.8,-58.8C215.3,-14.9,234.6,33.8,228.4,80.8C222.2,127.8,190.4,173.1,148.1,184C105.8,195,52.9,171.5,-2.4,174.8C-57.8,178.2,-115.6,208.4,-137.5,190.9C-159.3,173.3,-145.3,108,-153,56.3C-160.7,4.6,-190.2,-33.4,-178.3,-54.2C-166.4,-75.1,-113.2,-78.8,-76.6,-93.6C-40,-108.3,-20,-134.2,11.9,-150.5C43.7,-166.8,87.4,-173.6,120,-157.6Z"
                  />
                </g>
              </g>
            </g>
          </mask>
        </defs>

        <image
          href={HELMET}
          x="0"
          y="0"
          width={VIEWBOX_WIDTH}
          height={VIEWBOX_HEIGHT}
          preserveAspectRatio="xMidYMax meet"
          mask="url(#helmetBlobMask)"
        />
      </svg>

      <span className="hover-hint">MOVE YOUR CURSOR</span>
    </div>
  );
}
