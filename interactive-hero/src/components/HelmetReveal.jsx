import { useEffect, useRef } from "react";

const PORTRAIT = "/images/portrait.png";
const HELMET = "/images/helmet.png";
const WIREFRAME = "/images/helmet-wireframe.png";

const VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const TRAIL_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_prev;
uniform vec2 u_res;
uniform vec2 u_mouse;
uniform vec2 u_prevMouse;
uniform float u_radius;
uniform float u_active;
uniform float u_time;

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec2 texel = 1.0 / u_res;

  vec2 flow = (vec2(
    noise(v_uv * 6.0 + u_time * 0.35),
    noise(v_uv * 6.0 - u_time * 0.35 + 13.7)
  ) - 0.5) * texel * 2.2;

  vec2 uv = v_uv + flow;
  float c = texture(u_prev, uv).r * 0.36;
  c += texture(u_prev, uv + vec2(texel.x, 0.0) * 1.6).r * 0.12;
  c += texture(u_prev, uv - vec2(texel.x, 0.0) * 1.6).r * 0.12;
  c += texture(u_prev, uv + vec2(0.0, texel.y) * 1.6).r * 0.12;
  c += texture(u_prev, uv - vec2(0.0, texel.y) * 1.6).r * 0.12;
  c += texture(u_prev, uv + texel * 1.2).r * 0.04;
  c += texture(u_prev, uv - texel * 1.2).r * 0.04;
  c += texture(u_prev, uv + vec2(texel.x, -texel.y) * 1.2).r * 0.04;
  c += texture(u_prev, uv + vec2(-texel.x, texel.y) * 1.2).r * 0.04;

  c *= 0.964;

  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  float dist = sdSegment(v_uv * aspect, u_prevMouse * aspect, u_mouse * aspect);
  float n = (noise(v_uv * 10.0 + u_time * 1.2) - 0.5) * 0.018;
  float brush = smoothstep(u_radius + n, (u_radius * 0.45) + n, dist) * u_active;

  float val = clamp(max(c, brush), 0.0, 1.0);
  fragColor = vec4(val, 0.0, 0.0, 1.0);
}`;

const RENDER_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_trail;
uniform sampler2D u_helmet;
uniform sampler2D u_wireframe;
uniform vec4 u_portraitRect;
uniform vec2 u_screenRes;
uniform float u_time;
uniform float u_mode;

float getTopoElevation(vec2 screenPx, float t) {
  float nx = screenPx.x * 0.0026;
  float ny = screenPx.y * 0.0026;
  return
    sin(nx * 2.2 + t * 0.35) * cos(ny * 2.0 - t * 0.25) +
    0.55 * sin(nx * 4.5 - ny * 3.2 + t * 0.45) +
    0.25 * cos(nx * 7.2 + ny * 6.0 - t * 0.3);
}

void main() {
  float raw = texture(u_trail, v_uv).r;
  float mask = smoothstep(0.22, 0.28, raw);

  if (u_mode < 0.5) {
    vec2 screenPx = vec2(v_uv.x * u_screenRes.x, (1.0 - v_uv.y) * u_screenRes.y);
    float elev = getTopoElevation(screenPx, u_time);

    float bandPos = elev / 0.35;
    float bandIndex = floor(bandPos);
    float frac = fract(bandPos);

    float isEven = mod(bandIndex, 2.0);
    float edgeAA = smoothstep(0.0, 0.025, frac) * (1.0 - smoothstep(0.975, 1.0, frac));
    float bandFill = abs(isEven) > 0.5 ? edgeAA : (1.0 - edgeAA);

    fragColor = vec4(0.90, 0.90, 0.87, mask * bandFill * 0.36);
  } else {
    vec2 pUv = (v_uv - u_portraitRect.xy) / u_portraitRect.zw;
    if (pUv.x < 0.0 || pUv.x > 1.0 || pUv.y < 0.0 || pUv.y > 1.0) {
      discard;
    }

    vec2 texUv = vec2(pUv.x, 1.0 - pUv.y);
    vec4 helmetCol = texture(u_helmet, texUv);
    vec4 wireCol = texture(u_wireframe, texUv);

    float wireLum = dot(wireCol.rgb, vec3(0.299, 0.587, 0.114));
    float lineAlpha = smoothstep(0.95, 0.45, wireLum) * wireCol.a;

    float cycle = fract(u_time * 0.55);
    float headTop = 0.02;
    float headBottom = 0.78;
    float scanY = mix(headTop - 0.14, headBottom + 0.14, cycle);

    float trailDist = scanY - texUv.y;
    float scanBand = smoothstep(0.26, 0.0, trailDist) * smoothstep(-0.02, 0.015, trailDist);
    float leadingEdge = smoothstep(0.025, 0.0, abs(trailDist)) * 0.25;

    vec3 wireInk = vec3(0.08, 0.09, 0.07);
    float wireAlpha = lineAlpha * clamp(scanBand * 0.85 + leadingEdge, 0.0, 0.92);

    vec3 finalRgb = mix(wireInk, helmetCol.rgb, mask);
    float finalAlpha = mix(wireAlpha, helmetCol.a, mask);

    fragColor = vec4(finalRgb, finalAlpha);
  }
}`;

export default function HelmetReveal({ onProgress, onReady }) {
  const wrapRef = useRef(null);
  const portraitRef = useRef(null);
  const bgCanvasRef = useRef(null);
  const helmetCanvasRef = useRef(null);

  useEffect(() => {
    const container = wrapRef.current;
    const bgCanvas = bgCanvasRef.current;
    const helmetCanvas = helmetCanvasRef.current;
    if (!container || !bgCanvas || !helmetCanvas) return;

    const gl = helmetCanvas.getContext("webgl2", { alpha: true, premultipliedAlpha: false });
    const bgCtx = bgCanvas.getContext("2d");
    if (!gl || !bgCtx) return;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error("Shader compile error:", gl.getShaderInfoLog(s));
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const link = (vsSrc, fsSrc) => {
      const vs = compile(gl.VERTEX_SHADER, vsSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        console.error("Program link error:", gl.getProgramInfoLog(p));
        gl.deleteProgram(p);
        return null;
      }
      return p;
    };

    const trailProg = link(VERT_SRC, TRAIL_FRAG_SRC);
    const renderProg = link(VERT_SRC, RENDER_FRAG_SRC);
    if (!trailProg || !renderProg) return;

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const simW = Math.max(256, Math.floor(window.innerWidth * 0.5));
    const simH = Math.max(256, Math.floor(window.innerHeight * 0.5));

    const createFBO = (w, h) => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fbo };
    };

    let fboA = createFBO(simW, simH);
    let fboB = createFBO(simW, simH);

    const mouse = {
      x: 0.5,
      y: 0.5,
      smoothX: 0.5,
      smoothY: 0.5,
      prevX: 0.5,
      prevY: 0.5,
      active: 0,
      lastMove: 0,
      parallaxX: 0,
      parallaxY: 0,
      targetParallaxX: 0,
      targetParallaxY: 0,
    };

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      bgCanvas.width = w;
      bgCanvas.height = h;
      helmetCanvas.width = w;
      helmetCanvas.height = h;
    };
    window.addEventListener("resize", resize);
    resize();

    const onPointerMove = (e) => {
      const nx = e.clientX / window.innerWidth;
      const ny = 1.0 - e.clientY / window.innerHeight;

      if (mouse.active < 0.05) {
        mouse.smoothX = mouse.prevX = nx;
        mouse.smoothY = mouse.prevY = ny;
      }
      mouse.x = nx;
      mouse.y = ny;
      mouse.lastMove = performance.now();

      const normX = nx - 0.5;
      const normY = e.clientY / window.innerHeight - 0.5;
      mouse.targetParallaxX = normX * 22;
      mouse.targetParallaxY = normY * 12;
    };

    const onPointerLeave = () => {
      mouse.targetParallaxX = 0;
      mouse.targetParallaxY = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    const preloadImage = (src) =>
      new Promise((resolve) => {
        const img = new Image();
        img.src = src;
        img.onload = () => resolve(img);
        img.onerror = () => resolve(img);
      });

    let loadedCount = 0;
    const track = (promise) =>
      promise.then((img) => {
        loadedCount += 1;
        onProgress?.(Math.round((loadedCount / 3) * 100));
        return img;
      });

    let frameId = 0;
    let isCancelled = false;
    let readyTimer = null;

    Promise.all([
      track(preloadImage(PORTRAIT)),
      track(preloadImage(HELMET)),
      track(preloadImage(WIREFRAME)),
    ]).then(([, helmetImg, wireImg]) => {
      if (isCancelled) return;

      const createLoadedTexture = (image) => {
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return tex;
      };

      const helmetTex = createLoadedTexture(helmetImg);
      const wireTex = createLoadedTexture(wireImg);

      readyTimer = setTimeout(() => {
        if (!isCancelled) onReady?.();
      }, 350);

      const render = (now) => {
        const timeSec = now * 0.001;
        const isMoving = now - mouse.lastMove < 130;
        mouse.active += ((isMoving ? 1 : 0) - mouse.active) * 0.14;

        mouse.prevX = mouse.smoothX;
        mouse.prevY = mouse.smoothY;
        mouse.smoothX += (mouse.x - mouse.smoothX) * 0.35;
        mouse.smoothY += (mouse.y - mouse.smoothY) * 0.35;

        mouse.parallaxX += (mouse.targetParallaxX - mouse.parallaxX) * 0.07;
        mouse.parallaxY += (mouse.targetParallaxY - mouse.parallaxY) * 0.07;
        const transformStr = `translate3d(${mouse.parallaxX.toFixed(2)}px, ${mouse.parallaxY.toFixed(2)}px, 0) scale(1.03)`;

        if (portraitRef.current) {
          portraitRef.current.style.transform = transformStr;
        }
        if (helmetCanvasRef.current) {
          helmetCanvasRef.current.style.transform = transformStr;
        }

        const speed = Math.hypot(mouse.smoothX - mouse.prevX, mouse.smoothY - mouse.prevY);
        const radius = Math.min(0.22, 0.13 + speed * 1.35);

        // 1. Update fluid simulation FBO
        gl.bindFramebuffer(gl.FRAMEBUFFER, fboB.fbo);
        gl.viewport(0, 0, simW, simH);
        gl.useProgram(trailProg);

        const posLoc1 = gl.getAttribLocation(trailProg, "a_pos");
        gl.enableVertexAttribArray(posLoc1);
        gl.vertexAttribPointer(posLoc1, 2, gl.FLOAT, false, 0, 0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, fboA.tex);
        gl.uniform1i(gl.getUniformLocation(trailProg, "u_prev"), 0);
        gl.uniform2f(gl.getUniformLocation(trailProg, "u_res"), simW, simH);
        gl.uniform2f(gl.getUniformLocation(trailProg, "u_mouse"), mouse.smoothX, mouse.smoothY);
        gl.uniform2f(gl.getUniformLocation(trailProg, "u_prevMouse"), mouse.prevX, mouse.prevY);
        gl.uniform1f(gl.getUniformLocation(trailProg, "u_radius"), radius);
        gl.uniform1f(gl.getUniformLocation(trailProg, "u_active"), mouse.active);
        gl.uniform1f(gl.getUniformLocation(trailProg, "u_time"), timeSec);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        const tmp = fboA;
        fboA = fboB;
        fboB = tmp;

        // 2. Render warm-stone topographic band fill masked by the fluid trail
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, helmetCanvas.width, helmetCanvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        gl.useProgram(renderProg);
        const posLoc2 = gl.getAttribLocation(renderProg, "a_pos");
        gl.enableVertexAttribArray(posLoc2);
        gl.vertexAttribPointer(posLoc2, 2, gl.FLOAT, false, 0, 0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, fboA.tex);
        gl.uniform1i(gl.getUniformLocation(renderProg, "u_trail"), 0);
        gl.uniform2f(gl.getUniformLocation(renderProg, "u_screenRes"), helmetCanvas.width, helmetCanvas.height);
        gl.uniform1f(gl.getUniformLocation(renderProg, "u_time"), timeSec);
        gl.uniform1f(gl.getUniformLocation(renderProg, "u_mode"), 0.0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
        bgCtx.drawImage(helmetCanvas, 0, 0);

        // 3. Render wireframe scanner pass + full helmet cutout
        gl.clear(gl.COLOR_BUFFER_BIT);
        const rect = container.getBoundingClientRect();
        const imgEl = portraitRef.current;
        const natW = (imgEl && imgEl.naturalWidth) || 800;
        const natH = (imgEl && imgEl.naturalHeight) || 1066;

        const scale = Math.min(rect.width / natW, rect.height / natH);
        const renderedW = natW * scale;
        const renderedH = natH * scale;
        const renderedLeft = rect.left + (rect.width - renderedW) / 2;
        const renderedBottom = rect.bottom;

        const uvX = renderedLeft / window.innerWidth;
        const uvY = 1.0 - renderedBottom / window.innerHeight;
        const uvW = renderedW / window.innerWidth;
        const uvH = renderedH / window.innerHeight;

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, helmetTex);
        gl.uniform1i(gl.getUniformLocation(renderProg, "u_helmet"), 1);

        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, wireTex);
        gl.uniform1i(gl.getUniformLocation(renderProg, "u_wireframe"), 2);

        gl.uniform1f(gl.getUniformLocation(renderProg, "u_mode"), 1.0);
        gl.uniform4f(
          gl.getUniformLocation(renderProg, "u_portraitRect"),
          uvX,
          uvY,
          uvW,
          uvH
        );
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        frameId = requestAnimationFrame(render);
      };

      frameId = requestAnimationFrame(render);
    });

    return () => {
      isCancelled = true;
      if (readyTimer) clearTimeout(readyTimer);
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, []);

  return (
    <>
      <canvas ref={bgCanvasRef} className="jelly-cursor-overlay" aria-hidden="true" />

      <div className="portrait-wrap" ref={wrapRef}>
        <img
          ref={portraitRef}
          src={PORTRAIT}
          className="portrait-image"
          alt="Portrait"
          draggable="false"
        />
        <div className="portrait-grain" />
        <span className="hover-hint">MOVE YOUR CURSOR</span>
      </div>

      <canvas
        ref={helmetCanvasRef}
        className="jelly-cursor-overlay"
        style={{ zIndex: 4, transformOrigin: "center bottom", willChange: "transform" }}
        aria-hidden="true"
      />
    </>
  );
}