/**
 * Renderizador de «líneas» (slat): redibuja fotos y videos como filas de barras
 * verticales cuyo grosor sigue el brillo. Un contexto WebGL por lienzo.
 *
 * Cada capa se promedia antes de subirla: la fuente se reduce a (xSquares·3)×(ySquares·3)
 * px por mitades sucesivas, así cada celda lee un solo tono suave.
 */
import { gsap } from 'gsap';

/** número = % del lienzo; 'NNvw' = % del ancho CSS del lienzo. */
export type Len = number | string;

export interface SlatConfig {
  gamma: number;
  blackPoint: number;
  whitePoint: number;
  threshold: number;
  xSquares: number;
  ySquares: number;
  /** Fracción de una celda (−0.02 = «−2%»). */
  minSquareWidth: number;
  maxSquareWidth: number;
  x: Len;
  y: Len;
  width: Len;
  height: Len;
  bgOpacity: number;
  fillOpacity: number;
}

export interface LayerDef {
  type: 'image' | 'video' | 'canvas';
  src?: string;
  el?: HTMLCanvasElement;
  flipX?: boolean;
  flipY?: boolean;
  loop?: boolean;
  cut?: number;
  fade?: number;
  /** Recorta la foto en un círculo sobre negro (lo de fuera se descarta). */
  mask?: 'circle';
  /** Centro del recorte en la foto, 0..1 (por defecto al centro). */
  focus?: [number, number];
  config: Partial<SlatConfig>;
}

/** Foto recortada en círculo sobre negro, lista para promediar. */
function circleCut(im: HTMLImageElement, focus: [number, number] = [0.5, 0.5]) {
  const w = im.naturalWidth, h = im.naturalHeight;
  const s = Math.min(w, h);
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const x = c.getContext('2d')!;
  x.fillStyle = '#000';
  x.fillRect(0, 0, s, s);
  x.beginPath();
  x.arc(s / 2, s / 2, s / 2 - 1, 0, Math.PI * 2);
  x.clip();
  const sx = Math.min(Math.max(0, focus[0] * w - s / 2), w - s);
  const sy = Math.min(Math.max(0, focus[1] * h - s / 2), h - s);
  x.drawImage(im, sx, sy, s, s, 0, 0, s, s);
  return c;
}

const DEFAULTS: SlatConfig = {
  gamma: 1, blackPoint: 0, whitePoint: 255, threshold: 255,
  xSquares: 100, ySquares: 100, minSquareWidth: -0.02, maxSquareWidth: 1.02,
  x: 0, y: 0, width: 100, height: 100, bgOpacity: 1, fillOpacity: 1,
};

/* ── Videos compartidos: un <video> por URL, reproducción con conteo de usuarios ── */
interface Clip { el: HTMLVideoElement; users: Set<object>; loop: boolean; ended: boolean }
const clips = new Map<string, Clip>();

function getClip(src: string, loop: boolean, reduced: boolean): Clip {
  let c = clips.get(src);
  if (c) return c;
  const el = document.createElement('video');
  el.crossOrigin = 'anonymous';
  el.muted = true;
  el.defaultMuted = true;
  el.playsInline = true;
  el.preload = 'auto';
  el.loop = loop;
  el.setAttribute('muted', '');
  el.setAttribute('playsinline', '');
  el.src = src;
  const clip: Clip = { el, users: new Set(), loop, ended: false };
  if (!loop) el.addEventListener('ended', () => { clip.ended = true; });
  if (reduced) {
    // Sin movimiento: un fotograma fijo (el último si el clip se reproduce una vez).
    el.addEventListener('loadedmetadata', () => {
      el.currentTime = loop ? Math.min(1, el.duration / 2) : Math.max(0, el.duration - 0.1);
    }, { once: true });
  }
  clips.set(src, clip);
  c = clip;
  return c;
}

function want(c: Clip, user: object, on: boolean, reduced: boolean) {
  if (on) c.users.add(user); else c.users.delete(user);
  if (reduced) return;
  if (c.users.size && !(c.ended && !c.loop)) c.el.play().catch(() => undefined);
  else if (!c.users.size) c.el.pause();
}

/* ── Promediado por mitades ── */
const scratch: HTMLCanvasElement[] = [];
function sc(i: number, w: number, h: number) {
  const c = scratch[i] ?? (scratch[i] = document.createElement('canvas'));
  if (c.width !== w) c.width = w;
  if (c.height !== h) c.height = h;
  return c;
}

function downsample(src: CanvasImageSource, sw: number, sh: number, out: HTMLCanvasElement) {
  const tw = out.width, th = out.height;
  let cur: CanvasImageSource = src, cw = sw, ch = sh, i = 0;
  while (cw / 2 >= tw && ch / 2 >= th) {
    const nw = Math.max(tw, Math.floor(cw / 2)), nh = Math.max(th, Math.floor(ch / 2));
    const c = sc(i++, nw, nh);
    const x = c.getContext('2d')!;
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    x.fillStyle = '#000';
    x.fillRect(0, 0, nw, nh);
    x.drawImage(cur, 0, 0, cw, ch, 0, 0, nw, nh);
    cur = c; cw = nw; ch = nh;
  }
  const o = out.getContext('2d')!;
  o.imageSmoothingEnabled = true;
  o.imageSmoothingQuality = 'high';
  o.fillStyle = '#000';
  o.fillRect(0, 0, tw, th);
  o.drawImage(cur, 0, 0, cw, ch, 0, 0, tw, th);
}

/* ── Shaders ── */
const VS = `
attribute vec2 aPos;
uniform vec4 uRect;   // x, y, w, h en px GL (y desde abajo)
uniform vec2 uRes;
void main() {
  vec2 p = (uRect.xy + aPos * uRect.zw) / uRes * 2.0 - 1.0;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTex;
uniform highp vec4 uRect;   // compartido con el vertex shader: misma precisión
uniform vec2 uGrid;
uniform vec2 uTexel;
uniform vec4 uLv;     // blackPoint, whitePoint, gamma, threshold
uniform vec2 uWr;     // ancho mínimo y máximo de la barra (en celdas)
uniform vec2 uFlip;
uniform float uCut;
uniform float uFade;
uniform vec4 uBg;
uniform vec4 uFill;
bool bad(vec4 c) { return c.a < 0.01 || (c.r < uCut && c.g < uCut && c.b < uCut); }
void main() {
  vec2 lg = (gl_FragCoord.xy - uRect.xy) / uRect.zw;          // 0..1, y hacia arriba
  if (lg.x < 0.0 || lg.y < 0.0 || lg.x > 1.0 || lg.y > 1.0) discard;
  vec2 lc = vec2(lg.x, 1.0 - lg.y);                            // y hacia abajo (como la imagen)
  vec2 ci = floor(lc * uGrid);
  vec2 cc = (ci + 0.5) / uGrid;
  if (uFlip.x > 0.5) cc.x = 1.0 - cc.x;
  if (uFlip.y > 0.5) cc.y = 1.0 - cc.y;
  vec4 c = texture2D(uTex, cc);
  if (bad(c)) discard;
  for (int dx = -1; dx <= 1; dx++) {
    for (int dy = -1; dy <= 1; dy++) {
      if (dx == 0 && dy == 0) continue;
      if (bad(texture2D(uTex, cc + vec2(float(dx), float(dy)) * uTexel))) discard;
    }
  }
  vec3 rgb = c.rgb;
  if (uLv.z != 1.0) rgb = pow(rgb, vec3(uLv.z));
  rgb = clamp((rgb * 255.0 - uLv.x) / (uLv.y - uLv.x), 0.0, 1.0);
  float br = (rgb.r + rgb.g + rgb.b) / 3.0 * c.a;
  if (uFade > 0.0) br = mix(br, 1.0, 1.0 - smoothstep(0.0, uFade, lg.y));
  if (br > uLv.w / 255.0) { gl_FragColor = uBg; return; }
  float lw = (1.0 - br) * (uWr.y - uWr.x) + uWr.x;
  float cx = fract(lc.x * uGrid.x);
  gl_FragColor = abs(cx - 0.5) < lw * 0.5 ? uFill : uBg;
}`;

function hex(c: string): [number, number, number] {
  const n = parseInt(c.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export interface Layer {
  def: LayerDef;
  config: SlatConfig;
  small: HTMLCanvasElement;
  tex: WebGLTexture | null;
  ready: boolean;
  clip?: Clip;
  lastTime: number;
}

export interface Slat {
  canvas: HTMLCanvasElement;
  layers: Layer[];
  invalidate(): void;
  destroy(): void;
}

export function slatCanvas(
  canvas: HTMLCanvasElement,
  defs: LayerDef[],
  opts: { bg: string; fill: string; reduced?: boolean },
): Slat {
  const reduced = !!opts.reduced;
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false })!;
  const user = {};
  const layers: Layer[] = defs.map((def) => {
    const config: SlatConfig = { ...DEFAULTS, ...def.config };
    const small = document.createElement('canvas');
    small.width = config.xSquares * 3;
    small.height = config.ySquares * 3;
    return { def, config, small, tex: null, ready: false, lastTime: -1 };
  });

  let W = 1, H = 1, dirty = true;
  const slat: Slat = { canvas, layers, invalidate: () => { dirty = true; }, destroy };
  if (!gl) return slat;

  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const u = {
    rect: U('uRect'), res: U('uRes'), grid: U('uGrid'), texel: U('uTexel'), lv: U('uLv'), wr: U('uWr'),
    flip: U('uFlip'), cut: U('uCut'), fade: U('uFade'), bg: U('uBg'), fill: U('uFill'), tex: U('uTex'),
  };
  const bg = hex(opts.bg), fill = hex(opts.fill);

  const upload = (l: Layer) => {
    if (!l.tex) {
      l.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, l.tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    gl.bindTexture(gl.TEXTURE_2D, l.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l.small);
    l.ready = true;
    dirty = true;
  };

  // Carga de fuentes
  for (const l of layers) {
    const d = l.def;
    if (d.type === 'canvas' && d.el) {
      downsample(d.el, d.el.width, d.el.height, l.small);
      upload(l);
    } else if (d.type === 'image' && d.src) {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.decoding = 'async';
      im.onload = () => {
        if (d.mask === 'circle') {
          const c = circleCut(im, d.focus);
          downsample(c, c.width, c.height, l.small);
        } else {
          downsample(im, im.naturalWidth, im.naturalHeight, l.small);
        }
        upload(l);
      };
      im.src = d.src;
    } else if (d.type === 'video' && d.src) {
      l.clip = getClip(d.src, d.loop !== false, reduced);
    }
  }

  // Tamaño (DPR máx. 1.5)
  const ro = new ResizeObserver(() => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    W = Math.max(1, Math.round(r.width * dpr));
    H = Math.max(1, Math.round(r.height * dpr));
    canvas.width = W;
    canvas.height = H;
    dirty = true;
  });
  ro.observe(canvas);

  // Visible (con 20 % de margen): solo entonces dibuja y reproduce sus videos
  let visible = false;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    for (const l of layers) if (l.clip) want(l.clip, user, visible, reduced);
    dirty = true;
  }, { rootMargin: '20% 0px 20% 0px' });
  io.observe(canvas);

  const len = (v: Len, axis: number) => {
    if (typeof v === 'number') return (v / 100) * axis;
    // 'vw' = relativo al ancho del lienzo (aunque se use como alto)
    const n = parseFloat(v);
    return (n / 100) * (v.endsWith('vw') ? W : axis);
  };

  let sig = '';
  const tick = () => {
    if (!visible) return;
    for (const l of layers) {
      const v = l.clip?.el;
      if (v && v.readyState >= 2 && v.currentTime !== l.lastTime) {
        l.lastTime = v.currentTime;
        downsample(v, v.videoWidth, v.videoHeight, l.small);
        upload(l);
      }
    }
    const s = layers.map((l) => {
      const c = l.config;
      return `${c.x},${c.y},${c.width},${c.height},${c.blackPoint},${c.whitePoint},${c.gamma},${c.threshold},${c.bgOpacity}`;
    }).join('|');
    if (!dirty && s === sig) return;
    sig = s;
    dirty = false;
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.res, W, H);
    gl.uniform1i(u.tex, 0);
    for (const l of layers) {
      if (!l.ready || !l.tex) continue;
      const c = l.config;
      const x = len(c.x, W), y = len(c.y, H), w = len(c.width, W), h = len(c.height, H);
      gl.uniform4f(u.rect, x, H - y - h, w, h);
      gl.uniform2f(u.grid, c.xSquares, c.ySquares);
      gl.uniform2f(u.texel, 1 / l.small.width, 1 / l.small.height);
      gl.uniform4f(u.lv, c.blackPoint, c.whitePoint, c.gamma, c.threshold);
      gl.uniform2f(u.wr, c.minSquareWidth, c.maxSquareWidth);
      gl.uniform2f(u.flip, l.def.flipX ? 1 : 0, l.def.flipY ? 1 : 0);
      gl.uniform1f(u.cut, l.def.cut ?? (l.def.type === 'video' ? 0.01 : 0.035));
      gl.uniform1f(u.fade, l.def.fade ?? 0);
      gl.uniform4f(u.bg, bg[0], bg[1], bg[2], c.bgOpacity);
      gl.uniform4f(u.fill, fill[0], fill[1], fill[2], c.fillOpacity);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, l.tex);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
  };
  gsap.ticker.add(tick);

  function destroy() {
    gsap.ticker.remove(tick);
    ro.disconnect();
    io.disconnect();
    for (const l of layers) if (l.clip) want(l.clip, user, false, reduced);
  }
  return slat;
}

/** Generador pseudoaleatorio con semilla (×16807 mod 2147483647). */
export function lcg(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
