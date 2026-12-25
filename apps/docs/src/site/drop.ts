/* The drop on the landing headline: one lens of liquid glass with a small satellite, drawn in WebGL over the
   real heading. The canvas is only as large as the drop and travels with it; everything else stays DOM. */

export type DropMode = "tonal" | "bordered" | "elevated" | "glass" | "liquid-glass" | "crystal";
const MODES: DropMode[] = ["tonal", "bordered", "elevated", "glass", "liquid-glass", "crystal"];

export type DropParts = {
  /** The hero section: pointer bounds, colors and the lamp are read from it. */
  root: HTMLElement;
  /** The box the drop lives in. Coordinates below are relative to `layer`, which covers it. */
  layer: HTMLElement;
  title: HTMLElement;
  canvas: HTMLCanvasElement;
  /** The focusable control that stands for the drop. */
  grip: HTMLElement;
  /** A hidden element whose computed style resolves token expressions. */
  probe: HTMLElement;
  /** Empty space under the headline that the drop hangs into; its height is set here. */
  room: HTMLElement;
  hint: HTMLElement;
  onUse: () => void;
};

type Line = { text: string; x: number; y: number; rtl: boolean };
type Rgba = [number, number, number, number];

const VERT = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D T;
uniform vec2 R,O,C,B,SC,SD;
uniform vec4 TR,LAMP;
uniform vec3 BG,INK,TINT,ACC,TONAL,TONALINK,RAISED,LINE;
uniform vec2 LAMPA;
uniform float DPR,RAD,SR,SQ,K,BEV,DEPTH,DARK,STR,TS;
uniform float M[6];
out vec4 o;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float sd(vec2 p){
  vec2 q=p-C;vec2 n=vec2(-SD.y,SD.x);
  q=SD*(dot(q,SD)/STR)+n*(dot(q,n)*sqrt(STR));
  return smin(box(q,B,RAD),box(p-SC,vec2(SR),SQ),K);
}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float cov(vec2 p,float lod){return textureLod(T,(p-TR.xy)*TR.zw,lod).r;}
vec3 ground(vec2 p){
  float t=length(p-LAMP.xy)/LAMP.z;
  float al=t<.45?mix(LAMPA.x,LAMPA.y,t/.45):mix(LAMPA.y,0.,clamp((t-.45)/.55,0.,1.));
  return mix(BG,TINT,al);
}
vec3 scene(vec2 p){return mix(ground(p),INK,cov(p,0.));}
vec3 env(vec3 r){
  float top=smoothstep(.25,.9,-r.y)*smoothstep(-.2,.5,r.z);
  float soft=smoothstep(.55,.75,-r.y)*smoothstep(.5,.1,abs(r.x+.25));
  vec3 c=mix(mix(vec3(.93,.91,.99),vec3(.02,.015,.05),DARK),mix(vec3(1.),vec3(.55,.5,.75),DARK),top)+vec3(1.4)*soft;
  c+=TINT*mix(.35,1.3,DARK)*smoothstep(.2,.95,r.y)*smoothstep(-.6,.6,r.x);
  c+=ACC*1.1*smoothstep(.93,.99,dot(r,normalize(vec3(-.75,.45,.3))));
  return c;
}
void main(){
  vec2 p=O+vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/DPR;
  float d=sd(p);float q=BEV/40.;
  /* Crystal is the same glass, cut flatter and with a clear line on its edge. */
  float still=M[5],deep=M[4]+still,frost=M[3],lift=M[2],line=M[1],tone=M[0];
  if(d>0.){
    if(d>74.*q){o=vec4(0.);return;}
    float sh=smoothstep(52.*q,-26.*q,sd(p-vec2(0.,22.*q)))*.55+smoothstep(12.*q,-4.*q,sd(p-vec2(0.,5.*q)))*.35;
    float hi=smoothstep(96.*q,-44.*q,sd(p-vec2(0.,30.*q)))*.5+smoothstep(10.*q,-4.*q,sd(p-vec2(0.,4.*q)))*.22;
    float ca=smoothstep(44.*q,-60.*q,sd(p-vec2(0.,40.*q)))*smoothstep(-2.,26.*q,d);
    vec3 shade=mix(TINT*vec3(.34,.16,.62),vec3(0.),DARK);
    float sa=sh*(deep+frost*.5)*mix(.24,.75,DARK)+hi*lift*mix(.3,.85,DARK);
    vec3 rgb=shade*sh*(deep+frost*.5)*mix(.24,.75,DARK);
    /* Light the glass gathers falls under it: added in dark, laid on as clean color in light. */
    float glow=ca*deep;
    rgb+=TINT*glow*.5*DARK;
    float la=glow*.3*(1.-DARK);
    rgb=rgb*(1.-la)+mix(vec3(1.),TINT,.75)*la;sa=sa*(1.-la)+la;
    o=vec4(rgb,sa)*smoothstep(74.*q,46.*q,d);return;
  }
  vec2 g=vec2(sd(p+vec2(1.,0.))-sd(p-vec2(1.,0.)),sd(p+vec2(0.,1.))-sd(p-vec2(0.,1.)));g/=max(length(g),1e-4);
  float t=clamp(-d/BEV,0.,1.);float u=1.-t;
  float h=sqrt(max(1.-u*u,0.));
  vec3 n=normalize(vec3(g*(u/max(h,.08)),1.));
  vec3 v=vec3(0.,0.,-1.);
  vec3 col=vec3(0.);float al=0.;
  if(deep>.002){
    vec3 acc=vec3(0.),ws=vec3(0.);
    for(int i=0;i<7;i++){
      float f=float(i)/6.;
      vec3 r=refract(v,n,1./mix(1.38,1.62,f));
      vec2 s=p+r.xy/max(-r.z,.2)*(DEPTH*(.35+h));
      s=mix(s,C+(s-C)*.95,h);
      vec3 w=vec3(smoothstep(.35,1.,f),1.-abs(f-.5)*2.,smoothstep(.65,0.,f));
      acc+=scene(s)*w;ws+=w;
    }
    vec3 c=acc/ws;
    c=mix(c,c*mix(vec3(1.),TINT,.5),mix(.07,.18,DARK)*h)+mix(vec3(0.),vec3(.045,.04,.07),DARK)*h;
    float F=.03+.97*pow(1.-n.z,4.);
    vec3 rf=reflect(v,n);rf.z=abs(rf.z);
    c=mix(c,env(rf),clamp(F,0.,1.)*mix(.55,.9,DARK));
    c+=vec3(1.)*pow(max(dot(n,normalize(vec3(-.45,-.8,.55)+vec3(0.,0.,1.))),0.),140.)*1.1;
    float rim=smoothstep(.5,0.,t)*pow(max(dot(-g,normalize(vec2(.5,.85))),0.),3.);
    c+=mix(vec3(1.),TINT,.6)*rim*.5*DARK;
    c=mix(c,mix(TINT,vec3(1.),.25),rim*.55*(1.-DARK));
    c+=vec3(1.)*smoothstep(1.6,0.,-d)*.35*max(dot(g,normalize(vec2(-.5,-.85))),0.);
    c+=vec3(1.)*smoothstep(2.6,1.2,-d)*mix(.55,.4,DARK)*still/max(deep,.001);
    col+=c*deep;al+=deep;
  }
  if(frost>.002){
    float c=0.;float rr=BEV*.42;float lod=log2(max(rr*TS*.45,1.));
    for(int i=0;i<12;i++){
      float f=float(i);float an=f*2.39996+hash(gl_FragCoord.xy)*6.283;
      c+=cov(p+vec2(cos(an),sin(an))*rr*sqrt((f+.5)/12.),lod);
    }
    vec3 b=mix(ground(p),INK,c/12.);
    b=mix(b,mix(vec3(1.),TINT,.12),mix(.52,.1,DARK));
    float edge=smoothstep(1.5,0.,-d);
    b+=vec3(1.)*edge*mix(.5,.3,DARK)*(.35+.65*max(dot(g,normalize(vec2(-.5,-.85))),0.));
    col+=b*frost;al+=frost;
  }
  float c0=(tone+lift)>.002?cov(p,0.):0.;
  col+=mix(TONAL,TONALINK,c0)*tone;al+=tone;
  col+=mix(RAISED,INK,c0)*lift;al+=lift;
  float ln=smoothstep(2.2,1.2,-d)*line;
  col=col*(1.-ln)+LINE*ln;al=al*(1.-ln)+ln;
  col+=(hash(gl_FragCoord.xy+.5)-.5)/255.*1.5*al;
  float aa=smoothstep(0.,-1.2,d);
  o=vec4(col*aa,al*aa);
}`;

/* In radii of the satellite: the distance over which the two shapes flow together. */
const REST_JOIN = .9, FULL_JOIN = 3.3;
const UNIFORMS = ["T", "R", "O", "C", "B", "SC", "SD", "TR", "LAMP", "LAMPA", "BG", "INK", "TINT", "ACC", "TONAL", "TONALINK", "RAISED", "LINE", "DPR", "RAD", "SR", "SQ", "K", "BEV", "DEPTH", "DARK", "STR", "TS", "M"] as const;
type Uniforms = Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

/** A spring step with exact damping, stable at any frame time. */
function spring(value: number, velocity: number, goal: number, stiffness: number, ratio: number, dt: number): [number, number] {
  const damping = 2 * ratio * Math.sqrt(stiffness);
  const steps = Math.max(1, Math.ceil(dt / .004));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    velocity += (stiffness * (goal - value) - damping * velocity) * h;
    value += velocity * h;
  }
  return [value, velocity];
}

/** Past the edge the pull thins out but never stops, so the limit feels elastic and not like a wall. */
const rubber = (over: number, reach: number) => Math.sign(over) * reach * (1 - 1 / (Math.abs(over) * .55 / reach + 1));

export class Drop {
  private gl: WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private uniforms: Uniforms | null = null;
  private texture: WebGLTexture | null = null;
  private sheet = document.createElement("canvas");
  private swatch = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  private frame = 0;
  private last = 0;
  private seen = true;
  private dead = false;
  private used = false;
  private queued = 0;

  /* Layout, in layer pixels. */
  private dpr = 1;
  private width = 0;
  private height = 0;
  private fontSize = 0;
  private lines: Line[] = [];
  private sheetBox = { x: 0, y: 0, w: 1, h: 1, scale: 1 };
  private lens = { w: 0, h: 0 };
  private satellite = { r: 0 };
  /* The furthest the satellite may sit from the middle of the lens, and the side it is on: 1, or -1 in Persian. */
  private widest = 0; private side = 1;
  /* How willing the two are to join: little at rest, so they stand apart, and more the faster they move. */
  private join = REST_JOIN;
  private home = { x: 0, y: 0 };
  private margin = 0;
  private min = { x: 0, y: 0 };
  private max = { x: 0, y: 0 };
  private lamp = { x: 0, y: 0, r: 1 };

  /* Motion. */
  private x = 0; private y = 0; private vx = 0; private vy = 0;
  private sx = 0; private sy = 0; private svx = 0; private svy = 0;
  private stretch = 1; private stretchV = 0; private dirX = 1; private dirY = 0;
  private goal: { x: number; y: number } | null = null;
  private drag: { id: number; ox: number; oy: number; px: number; py: number; trail: [number, number, number][] } | null = null;
  private weights = [0, 0, 0, 0, 1, 0];
  private mode: DropMode = "liquid-glass";
  private round = 1; private roundGoal = 1;
  private calmQuery = matchMedia("(prefers-reduced-motion: reduce)");
  private colors = { bg: [0, 0, 0, 1] as Rgba, ink: [1, 1, 1, 1] as Rgba, tint: [.5, .3, 1, 1] as Rgba, accent: [.6, .9, .2, 1] as Rgba, tonal: [0, 0, 0, 1] as Rgba, tonalInk: [1, 1, 1, 1] as Rgba, raised: [0, 0, 0, 1] as Rgba, line: [1, 1, 1, 1] as Rgba, lamp: 0, lampMid: 0, dark: 1 };
  private observers: { disconnect(): void }[] = [];
  private off: (() => void)[] = [];

  constructor(private parts: DropParts, mode: DropMode) {
    this.mode = mode;
    this.weights = MODES.map(name => (name === mode ? 1 : 0));
    this.start();
    const { root, layer, canvas, grip } = parts;
    const listen = <K extends keyof HTMLElementEventMap>(target: EventTarget, type: K | string, handler: (event: never) => void, options?: AddEventListenerOptions) => {
      target.addEventListener(type, handler as EventListener, options);
      this.off.push(() => target.removeEventListener(type, handler as EventListener, options));
    };
    listen(root, "pointerdown", this.down);
    listen(root, "pointermove", this.move);
    listen(root, "pointerup", this.up);
    listen(root, "pointercancel", this.up);
    listen(grip, "keydown", this.key);
    listen(canvas, "webglcontextlost", (event: Event) => { event.preventDefault(); this.gl = null; cancelAnimationFrame(this.frame); this.frame = 0; });
    listen(canvas, "webglcontextrestored", () => { this.start(); this.paper(); this.wake(); });
    listen(document, "visibilitychange", () => { if (!document.hidden) this.wake(); });
    listen(this.calmQuery, "change", () => this.wake());
    listen(document.fonts, "loadingdone", () => this.refresh());
    /* A phone's address bar changes the height all the time; only a real change of window refits the type. */
    let tall = innerHeight;
    listen(window, "resize", () => { if (Math.abs(innerHeight - tall) > 120) { tall = innerHeight; this.refresh(); } });

    const resize = new ResizeObserver(() => { if (Math.abs(layer.clientWidth - this.width) > .5 || Math.abs(layer.clientHeight - this.height) > .5) this.refresh(); });
    resize.observe(layer);
    const view = new IntersectionObserver(entries => { this.seen = entries[entries.length - 1].isIntersecting; if (this.seen) this.wake(); }, { rootMargin: "64px" });
    view.observe(root);
    /* Theme, brand hue, radius and surface mode all arrive as attributes on the document or on a themed ancestor. */
    const watch = new MutationObserver(() => this.refresh());
    for (let node: HTMLElement | null = root; node; node = node.parentElement) {
      if (node === document.documentElement || node.hasAttribute("data-theme")) watch.observe(node, { attributes: true, attributeFilter: ["data-theme", "data-brand", "data-radius", "data-surface-style", "style", "dir", "lang", "class", "data-motion"] });
    }
    this.observers.push(resize, view, watch);
    this.layout(true);
    void document.fonts.ready.then(() => { if (!this.dead) this.refresh(); });
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.frame);
    cancelAnimationFrame(this.queued);
    this.observers.forEach(observer => observer.disconnect());
    this.off.forEach(remove => remove());
    // A remount on the same canvas gets the same context back, so it is closed only once the canvas has left the page.
    const { gl, parts: { canvas } } = this;
    setTimeout(() => { if (!canvas.isConnected) gl?.getExtension("WEBGL_lose_context")?.loseContext(); });
  }

  setMode(mode: DropMode) {
    if (mode === this.mode) return;
    this.mode = mode;
    this.wake();
  }

  /** Measure and repaint on the next frame; many causes in one frame cost one pass. */
  refresh() {
    if (this.queued || this.dead) return;
    this.queued = requestAnimationFrame(() => { this.queued = 0; this.layout(false); });
  }

  /** Measure now, before the browser paints: for a change of text. */
  relayout() {
    if (this.dead) return;
    this.layout(true);
  }

  private get calm() {
    return this.calmQuery.matches || this.parts.root.closest('[data-motion="none"]') !== null;
  }

  private start() {
    const { canvas, root } = this.parts;
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
    root.dataset.drop = gl ? "gl" : "css";
    if (!gl) return;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(program, 0, "a");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { root.dataset.drop = "css"; return; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.disable(gl.BLEND);
    this.uniforms = Object.fromEntries(UNIFORMS.map(name => [name, gl.getUniformLocation(program, name)])) as Uniforms;
    this.program = program;
    this.gl = gl;
  }

  /** Resolve a CSS color expression in the hero's own scope, whatever syntax the browser computes it to. */
  private color(expression: string): Rgba {
    const { probe } = this.parts;
    const context = this.swatch;
    probe.style.color = expression;
    const computed = getComputedStyle(probe).color;
    if (!context) return [0, 0, 0, 1];
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = computed;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return [r / 255, g / 255, b / 255, a / 255];
  }

  private readStyle() {
    const { root, probe, title } = this.parts;
    const c = this.colors;
    c.bg = this.color("var(--hero-ground)");
    c.ink = this.color(getComputedStyle(title).color);
    c.tint = this.color("var(--hero-tint)");
    c.accent = this.color("var(--hero-spark)");
    c.tonal = this.color("var(--hero-tonal)");
    c.tonalInk = this.color("var(--hero-tonal-ink)");
    c.raised = this.color("var(--hero-raised)");
    c.line = this.color("var(--hero-line)");
    c.lamp = this.color("var(--hero-lamp)")[3];
    c.lampMid = this.color("var(--hero-lamp-mid)")[3];
    c.dark = c.bg[0] * .3 + c.bg[1] * .6 + c.bg[2] * .1 < .4 ? 1 : 0;
    /* The corner follows the radius setting: a card radius as large as the smallest control is a full capsule. */
    const radius = parseFloat(getComputedStyle(probe).borderStartStartRadius) || 0;
    const full = parseFloat(getComputedStyle(probe).minBlockSize) || 24;
    const mode = document.documentElement.getAttribute("data-radius");
    const share = mode === "pill" ? 1 : Math.min(mode === "sharp" ? .12 : mode === "soft" ? .5 : 1, radius / full);
    this.roundGoal = share;
    if (this.calm || !this.width) this.round = share;
    void root;
  }

  /** Where the satellite rests: off the upper corner on the side the line ends, clear of the lens whatever its corners are.
   *  Never on the lens's own axis, where the two together would read as some object. */
  private perch(round: number) {
    const { w, h } = this.lens, { r } = this.satellite;
    const corner = Math.max(.02, round) * h / 2, away = corner + r * 2.1;
    const cx = w / 2 - corner, cy = h / 2 - corner;
    const dx = Math.min(cx + away * .7, this.widest);
    const dy = dx > cx ? -(cy + Math.sqrt(Math.max(0, away * away - (dx - cx) ** 2))) : -(cy + away);
    return { dx: dx * this.side, dy };
  }

  private layout(first: boolean) {
    const { layer, title, canvas, grip, root } = this.parts;
    const spans = Array.from(title.querySelectorAll<HTMLElement>("[data-line]"));
    if (!spans.length) return;
    const narrow = layer.clientWidth < 640;
    /* Fit: the widest line takes the whole measure. Two passes, because tracking scales with the size. */
    const measure = title.clientWidth;
    /* On a wide, short screen the type stops growing so the lines under it stay on the first screen. */
    const style = getComputedStyle(title);
    const leading = (parseFloat(style.lineHeight) || parseFloat(style.fontSize)) / parseFloat(style.fontSize);
    const most = Math.max(64, innerHeight * .26 / Math.sqrt(leading));
    let size = parseFloat(style.fontSize) || 100;
    for (let pass = 0; pass < 2; pass++) {
      const widest = Math.max(...spans.map(span => span.getBoundingClientRect().width));
      if (widest < 1) break;
      size = Math.min(most, Math.floor(size * measure / widest * 100) / 100);
      title.style.fontSize = `${size}px`;
    }
    this.fontSize = size;
    const moved = Math.abs(layer.clientWidth - this.width) > .5 || first;
    this.width = layer.clientWidth;
    this.height = layer.clientHeight;
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    const box = layer.getBoundingClientRect();
    const rtl = getComputedStyle(title).direction === "rtl";
    this.lines = spans.map(span => {
      const rect = span.getBoundingClientRect();
      const base = span.querySelector<HTMLElement>("[data-base]")!.getBoundingClientRect();
      return { text: span.textContent ?? "", x: (rtl ? rect.right : rect.left) - box.left, y: base.top - box.top, rtl };
    });
    const lastLine = this.lines[this.lines.length - 1];
    const word = spans[spans.length - 1].getBoundingClientRect();
    const wordWidth = word.width, wordStart = rtl ? box.right - word.right : word.left - box.left;
    const gutter = Math.max(0, rtl ? box.left - root.getBoundingClientRect().left : root.getBoundingClientRect().right - box.right);

    /* The drop is sized from the type, so it keeps its place on the word at every width. */
    const w = narrow ? this.width * .74 : size * 2.4;
    const h = narrow ? w * .53 : size * 1.12;
    const r = narrow ? w * .09 : size * .17;
    this.lens = { w, h };
    this.satellite = { r };
    this.side = rtl ? -1 : 1;
    const reach = this.width + Math.min(gutter, size * .2) * (narrow ? 0 : .6);
    /* It lies on the end of the last word, and never further out than the gutter allows. */
    const homeX = narrow ? reach - w / 2 : Math.min(wordStart + wordWidth * .66 + w / 2, reach - w / 2 - r * .6);
    this.home = { x: rtl ? this.width - homeX : homeX, y: lastLine.y - size * .3 };
    this.widest = w / 2 + (narrow ? Math.max(0, this.width - homeX - w / 2) + gutter * .8 : r * .6) - r;
    this.readStyle();
    const perch = this.perch(this.roundGoal);
    /* Room around the lens for the satellite, and for the shadow and light that fall under both. */
    this.margin = Math.ceil(Math.max(r * 3.1, h * .16) + r + h * .45);
    this.min = { x: w * .5 - gutter * .5, y: h * .5 - size * .1 };
    const shade = h * .16;
    const foot = this.home.y + h / 2 + shade;
    const titleBox = title.getBoundingClientRect();
    this.parts.room.style.blockSize = `${Math.max(0, Math.ceil(foot - (titleBox.bottom - box.top)))}px`;
    const hint = this.parts.hint;
    hint.style.marginInlineEnd = `${Math.max(0, Math.round((rtl ? this.home.x : this.width - this.home.x) - hint.offsetWidth / 2 + (narrow ? w * .12 : 0)))}px`;
    this.height = layer.clientHeight;
    this.max = { x: this.width - w * .5 + gutter * .5, y: Math.max(this.height - h * .5, this.home.y) };
    this.lamp = { x: this.home.x, y: this.home.y + h * .44, r: w * 1.3 };
    root.style.setProperty("--hero-lamp-x", `${this.lamp.x + box.left - root.getBoundingClientRect().left}px`);
    root.style.setProperty("--hero-lamp-y", `${this.lamp.y + box.top - root.getBoundingClientRect().top}px`);
    root.style.setProperty("--hero-lamp-r", `${this.lamp.r}px`);

    if (moved) {
      this.x = this.home.x; this.y = this.home.y; this.vx = this.vy = 0; this.goal = null; this.drag = null;
      this.sx = this.x + perch.dx; this.sy = this.y + perch.dy; this.svx = this.svy = 0;
      this.stretch = 1; this.stretchV = 0;
      /* Once, on arrival: the satellite buds out of the lens and settles. */
      if (first && !this.calm) { this.sx = this.x + perch.dx * .72; this.sy = this.y + perch.dy * .72; this.join = FULL_JOIN; }
    }
    const cw = Math.ceil(w + this.margin * 2), ch = Math.ceil(h + this.margin * 2);
    canvas.style.inlineSize = `${cw}px`;
    canvas.style.blockSize = `${ch}px`;
    const pw = Math.round(cw * this.dpr), ph = Math.round(ch * this.dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    grip.style.inlineSize = `${w}px`;
    grip.style.blockSize = `${h}px`;
    this.paper();
    this.wake();
    this.draw();
  }

  /** The headline again, as a coverage map the glass can bend. It is set from the measured line boxes. */
  private paper() {
    const { title, layer } = this.parts;
    const gl = this.gl;
    if (!gl || !this.lines.length) return;
    const style = getComputedStyle(title);
    const size = this.fontSize;
    const titleBox = title.getBoundingClientRect(), box = layer.getBoundingClientRect();
    const pad = Math.ceil(size * .12);
    const limit = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) as number, 4096);
    const w = titleBox.width + pad * 2, h = titleBox.height + pad * 2;
    const scale = Math.min(this.dpr, limit / w, limit / h);
    /* On whole device pixels, so a flat fill shows the same letter edges as the page beside it. */
    const snap = (value: number, origin: number) => Math.round((value + origin) * scale) / scale - origin;
    const x = snap(titleBox.left - box.left - pad, box.left), y = snap(titleBox.top - box.top - pad, box.top);
    this.sheetBox = { x, y, w, h, scale };
    const sheet = this.sheet;
    sheet.width = Math.ceil(w * scale);
    sheet.height = Math.ceil(h * scale);
    const context = sheet.getContext("2d")!;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = "#000";
    context.fillRect(0, 0, sheet.width, sheet.height);
    context.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
    context.font = `${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`;
    const tracking = parseFloat(style.letterSpacing);
    (context as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${Number.isFinite(tracking) ? tracking : 0}px`;
    context.fontKerning = "normal";
    context.textBaseline = "alphabetic";
    context.fillStyle = "#fff";
    for (const line of this.lines) {
      context.direction = line.rtl ? "rtl" : "ltr";
      context.textAlign = line.rtl ? "right" : "left";
      context.fillText(line.text, line.x, line.y);
    }
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, sheet);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  private local(event: PointerEvent) {
    const box = this.parts.layer.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  private hit(px: number, py: number, slack: number) {
    const { w, h } = this.lens;
    const radius = Math.max(4, this.round * h / 2);
    const qx = Math.abs(px - this.x) - w / 2 + radius, qy = Math.abs(py - this.y) - h / 2 + radius;
    const lens = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
    const satellite = Math.hypot(px - this.sx, py - this.sy) - this.satellite.r;
    return Math.min(lens, satellite) <= slack;
  }

  private down = (event: PointerEvent) => {
    if (this.drag || (event.pointerType === "mouse" && event.button !== 0)) return;
    const point = this.local(event);
    if (!this.hit(point.x, point.y, event.pointerType === "mouse" ? 2 : 10)) return;
    if (event.pointerType === "mouse") event.preventDefault();
    this.drag = { id: event.pointerId, ox: point.x - this.x, oy: point.y - this.y, px: point.x, py: point.y, trail: [[performance.now(), this.x, this.y]] };
    this.goal = null;
    this.vx = this.vy = 0;
    try { this.parts.root.setPointerCapture(event.pointerId); } catch { /* A pointer that is already gone needs no capture. */ }
    this.parts.root.dataset.held = "";
    this.touched();
    this.wake();
  };

  private move = (event: PointerEvent) => {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    const point = this.local(event);
    drag.px = point.x; drag.py = point.y;
    this.wake();
  };

  private up = (event: PointerEvent) => {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    this.drag = null;
    delete this.parts.root.dataset.held;
    /* The throw is the speed of the last tenth of a second, not of the last frame. */
    const now = performance.now();
    const from = drag.trail.find(sample => now - sample[0] < 110) ?? drag.trail[drag.trail.length - 1];
    const span = Math.max(.016, (now - from[0]) / 1000);
    this.vx = (this.x - from[1]) / span;
    this.vy = (this.y - from[2]) / span;
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > 4200) { this.vx *= 4200 / speed; this.vy *= 4200 / speed; }
    if (this.calm) this.vx = this.vy = 0;
    this.wake();
  };

  private key = (event: KeyboardEvent) => {
    const step = (event.shiftKey ? .5 : .125) * this.lens.h;
    const by: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const from = this.goal ?? { x: this.x, y: this.y };
    let goal: { x: number; y: number } | null = null;
    if (by[event.key]) goal = { x: from.x + by[event.key][0], y: from.y + by[event.key][1] };
    else if (event.key === "Home" || event.key === "Escape") goal = { ...this.home };
    if (!goal || this.drag) return;
    event.preventDefault();
    this.goal = { x: Math.min(this.max.x, Math.max(this.min.x, goal.x)), y: Math.min(this.max.y, Math.max(this.min.y, goal.y)) };
    this.touched();
    this.wake();
  };

  private touched() {
    if (this.used) return;
    this.used = true;
    this.parts.onUse();
  }

  private wake() {
    if (this.frame || this.dead || document.hidden || !this.seen) return;
    this.last = 0;
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (time: number) => {
    this.frame = 0;
    const dt = this.last ? Math.min(.034, (time - this.last) / 1000) : .016;
    this.last = time;
    const moving = this.step(dt);
    this.draw();
    if (moving && !document.hidden && this.seen) this.frame = requestAnimationFrame(this.tick);
  };

  /** Advance the motion by `dt` seconds. False once everything has come to rest. */
  private step(dt: number) {
    const calm = this.calm;
    const { min, max, lens, satellite } = this;
    const reach = lens.h * .7;
    const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
    const over = (value: number, low: number, high: number) => (value < low ? value - low : value > high ? value - high : 0);
    let busy = false;

    if (this.drag) {
      const drag = this.drag;
      let x = drag.px - drag.ox, y = drag.py - drag.oy;
      if (calm) { x = clamp(x, min.x, max.x); y = clamp(y, min.y, max.y); }
      else {
        x = clamp(x, min.x, max.x) + rubber(over(x, min.x, max.x), reach);
        y = clamp(y, min.y, max.y) + rubber(over(y, min.y, max.y), reach);
      }
      const k = 1 - Math.exp(-dt * 30);
      this.vx += ((x - this.x) / dt - this.vx) * k;
      this.vy += ((y - this.y) / dt - this.vy) * k;
      this.x = x; this.y = y;
      const now = performance.now();
      drag.trail.push([now, x, y]);
      while (drag.trail.length > 2 && now - drag.trail[0][0] > 160) drag.trail.shift();
      busy = true;
    } else if (calm) {
      const to = this.goal ?? { x: clamp(this.x, min.x, max.x), y: clamp(this.y, min.y, max.y) };
      this.x = to.x; this.y = to.y; this.vx = this.vy = 0; this.goal = null;
    } else if (this.goal) {
      [this.x, this.vx] = spring(this.x, this.vx, this.goal.x, 170, .78, dt);
      [this.y, this.vy] = spring(this.y, this.vy, this.goal.y, 170, .78, dt);
      if (Math.hypot(this.goal.x - this.x, this.goal.y - this.y) < .2 && Math.hypot(this.vx, this.vy) < 4) { this.x = this.goal.x; this.y = this.goal.y; this.vx = this.vy = 0; this.goal = null; }
      else busy = true;
    } else {
      /* A throw glides and slows; outside the box a spring leads it back, so it leans out and returns. */
      const ox = over(this.x, min.x, max.x), oy = over(this.y, min.y, max.y);
      const slow = Math.exp(-dt * 3.4);
      if (ox) [this.x, this.vx] = spring(this.x, this.vx, this.x - ox, 150, .82, dt); else { this.vx *= slow; this.x += this.vx * dt; }
      if (oy) [this.y, this.vy] = spring(this.y, this.vy, this.y - oy, 150, .82, dt); else { this.vy *= slow; this.y += this.vy * dt; }
      const still = Math.hypot(this.vx, this.vy) < 3 && Math.abs(over(this.x, min.x, max.x)) < .2 && Math.abs(over(this.y, min.y, max.y)) < .2;
      if (still) this.vx = this.vy = 0; else busy = true;
    }

    /* Crystal holds its shape: it follows the hand without swinging, stretching or flowing together. */
    const firm = this.mode === "crystal", loose = firm ? 900 : 120, swing = firm ? 1 : .42;
    const perch = this.perch(this.round);
    const ax = this.x + perch.dx, ay = this.y + perch.dy;
    if (calm) { this.sx = ax; this.sy = ay; this.svx = this.svy = 0; this.stretch = 1; this.stretchV = 0; this.join = REST_JOIN; }
    else {
      [this.sx, this.svx] = spring(this.sx, this.svx, ax, loose, swing, dt);
      [this.sy, this.svy] = spring(this.sy, this.svy, ay, loose, swing, dt);
      /* It may trail and part from the lens, but stays inside the canvas that carries both. */
      const far = Math.hypot(this.sx - ax, this.sy - ay);
      const spare = this.margin - satellite.r - lens.h * .12;
      this.sx = clamp(this.sx, this.x - lens.w / 2 - spare, this.x + lens.w / 2 + spare);
      this.sy = clamp(this.sy, this.y - lens.h / 2 - spare, this.y + lens.h / 2 + spare);
      const speed = Math.hypot(this.vx, this.vy);
      const lively = firm ? 0 : Math.min(1, (speed + Math.hypot(this.svx, this.svy)) / 260);
      this.join += (REST_JOIN + (FULL_JOIN - REST_JOIN) * lively - this.join) * (1 - Math.exp(-dt * (lively > .5 ? 12 : 5)));
      if (Math.abs(this.join - REST_JOIN) < .01) this.join = REST_JOIN; else busy = true;
      if (speed > 30) {
        const turn = 1 - Math.exp(-dt * 14);
        this.dirX += (this.vx / speed - this.dirX) * turn; this.dirY += (this.vy / speed - this.dirY) * turn;
        const length = Math.hypot(this.dirX, this.dirY) || 1;
        this.dirX /= length; this.dirY /= length;
      }
      [this.stretch, this.stretchV] = spring(this.stretch, this.stretchV, firm ? 1 : 1 + Math.min(.2, speed / 7000), 210, .36, dt);
      this.stretch = clamp(this.stretch, .86, 1.28);
      if (far > .25 || Math.hypot(this.svx, this.svy) > 3 || Math.abs(this.stretch - 1) > .002 || Math.abs(this.stretchV) > .02) busy = true;
      else { this.sx = ax; this.sy = ay; this.svx = this.svy = 0; this.stretch = 1; this.stretchV = 0; }
    }

    const ease = calm ? 1 : 1 - Math.exp(-dt * 7.5);
    MODES.forEach((name, index) => {
      const goal = name === this.mode ? 1 : 0;
      this.weights[index] += (goal - this.weights[index]) * ease;
      if (Math.abs(goal - this.weights[index]) < .004) this.weights[index] = goal; else busy = true;
    });
    this.round += (this.roundGoal - this.round) * ease;
    if (Math.abs(this.roundGoal - this.round) < .003) this.round = this.roundGoal; else busy = true;
    return busy;
  }

  private draw() {
    const { canvas, grip, layer } = this.parts;
    const { lens, margin, dpr } = this;
    if (!this.width) return;
    const real = devicePixelRatio || 1;
    const box = layer.getBoundingClientRect();
    /* The canvas lands on whole device pixels; the shader is told where it really is. */
    const snap = (value: number, origin: number) => Math.round((value + origin) * real) / real - origin;
    const left = snap(this.x - lens.w / 2 - margin, box.left), top = snap(this.y - lens.h / 2 - margin, box.top);
    const radius = Math.max(lens.h * .02, this.round * lens.h / 2);
    canvas.style.transform = `translate3d(${left}px,${top}px,0)`;
    grip.style.transform = `translate3d(${this.x - lens.w / 2}px,${this.y - lens.h / 2}px,0)`;
    grip.style.borderRadius = `${radius}px`;
    const gl = this.gl, u = this.uniforms;
    if (!gl || !u) return;
    const c = this.colors, s = this.sheetBox;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1i(u.T, 0);
    gl.uniform2f(u.R, canvas.width, canvas.height);
    gl.uniform2f(u.O, left, top);
    gl.uniform1f(u.DPR, dpr);
    gl.uniform2f(u.C, this.x, this.y);
    gl.uniform2f(u.B, lens.w / 2, lens.h / 2);
    gl.uniform1f(u.RAD, radius);
    gl.uniform2f(u.SC, this.sx, this.sy);
    gl.uniform1f(u.SR, this.satellite.r);
    /* The satellite stays a bead until the corners are nearly square. */
    gl.uniform1f(u.SQ, this.satellite.r * Math.min(1, Math.max(.14, (this.round - .1) * 2.4)));
    gl.uniform1f(u.K, this.satellite.r * this.join);
    gl.uniform2f(u.SD, this.dirX, this.dirY);
    gl.uniform1f(u.STR, this.stretch);
    const still = this.weights[5];
    gl.uniform1f(u.BEV, lens.h * (.24 - .13 * still));
    gl.uniform1f(u.DEPTH, lens.h * (.21 - .06 * still));
    gl.uniform4f(u.TR, s.x, s.y, s.scale / this.sheet.width, s.scale / this.sheet.height);
    gl.uniform1f(u.TS, s.scale);
    gl.uniform4f(u.LAMP, this.lamp.x, this.lamp.y, this.lamp.r, 0);
    gl.uniform2f(u.LAMPA, c.lamp, c.lampMid);
    gl.uniform3f(u.BG, c.bg[0], c.bg[1], c.bg[2]);
    gl.uniform3f(u.INK, c.ink[0], c.ink[1], c.ink[2]);
    gl.uniform3f(u.TINT, c.tint[0], c.tint[1], c.tint[2]);
    gl.uniform3f(u.ACC, c.accent[0], c.accent[1], c.accent[2]);
    gl.uniform3f(u.TONAL, c.tonal[0], c.tonal[1], c.tonal[2]);
    gl.uniform3f(u.TONALINK, c.tonalInk[0], c.tonalInk[1], c.tonalInk[2]);
    gl.uniform3f(u.RAISED, c.raised[0], c.raised[1], c.raised[2]);
    gl.uniform3f(u.LINE, c.line[0], c.line[1], c.line[2]);
    gl.uniform1f(u.DARK, c.dark);
    gl.uniform1fv(u.M, this.weights);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
