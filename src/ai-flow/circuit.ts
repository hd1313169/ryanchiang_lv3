// About 頁「AI 應用實踐高效設計」互動流程電路。
// 捲到電路時區段會釘住，繼續捲動電流才前進（scrub），跑完才放行；往回捲會倒退。
// 發亮提醒（光暈擴散、開關刀片發亮）不受捲動控制：電流往下經過時以固定時間播放一次。
// 原型：根目錄 原型_33_AI流程電路_v6.html（討論用，未接網站）。
// 注意：不可動到 gsap.globalTimeline，網站其他動畫（build-anim）共用同一個 GSAP。
// @ts-nocheck
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const NS = "http://www.w3.org/2000/svg";
const PX = 260;
const LEN_FACTOR = 3.4; // 釘住期間的捲動距離（畫面高度的倍數）
const MOBILE_BP = 720;

/* ================= 版面資料 ================= */
const LAYOUTS = {
  desk: {
    vb: [1200, 650], mw: 170, mh: 96,
    start: { c: [100, 120], r: 30 },
    end: { c: [200, 562], r: 28 },
    mods: { m1: [200, 72], m2: [520, 202], m3: [830, 72], m4: [830, 332], m5: [300, 332], m6: [380, 480] },
    s1: { p: [450, 120], yes: [492, 120], no: [450, 162], noRot: 90, label: [465, 98, "middle"], state: [462, 150, "start"] },
    W: {
      a: [[130, 120], [200, 120]], b: [[370, 120], [450, 120]], c: [[450, 120], [780, 120]], d: [[450, 120], [450, 250], [520, 250]],
      e: [[690, 250], [780, 250], [780, 120]], f: [[780, 120], [830, 120]], g: [[1000, 120], [1110, 120], [1110, 380], [1000, 380]],
      h: [[830, 380], [680, 380]], i: [[640, 380], [600, 380], [470, 380]], j: [[640, 380], [600, 380], [600, 528], [550, 528]],
      k: [[300, 380], [200, 380], [200, 534]], l: [[465, 576], [465, 612], [1140, 612], [1140, 380], [1000, 380]],
    },
    BASE: { c: [[492, 120], [780, 120]], d: [[450, 162], [450, 250], [520, 250]] },
    junctions: [[780, 120], [1110, 380], [600, 380]],
    gate: { d: "M800 450 H775 A45 45 0 0 0 775 540 H800 Z", amp: [772, 501] },
    vplus: "M1060 455 V535",
    t1: { src: [1060, 470], p: [1000, 470], ct: [960, 470], gateIn: [800, 470], openRot: 32, label: [900, 460, "middle"], state: [900, 487, "middle"], name: "Skill 檢查" },
    t2: { src: [1060, 520], p: [1000, 520], ct: [960, 520], gateIn: [800, 520], openRot: 32, label: [900, 510, "middle"], state: [900, 537, "middle"], name: "設計師審查" },
    gOut: [[730, 495], [660, 495], [660, 400]],
    r1: { box: [640, 360, 40, 40], state: [660, 350, "middle"] },
    notes: [[600, 110, "已有 DS", "start"], [800, 604, "設計迭代", "start"]],
  },
  mob: {
    vb: [360, 940], mw: 160, mh: 88,
    start: { c: [56, 54], r: 22 },
    end: { c: [100, 902], r: 24 },
    mods: { m1: [180, 10], m2: [20, 180], m3: [180, 330], m4: [180, 460], m6: [180, 600], m5: [20, 760] },
    s1: { p: [260, 140], yes: [260, 182], no: [218, 140], noRot: 90, label: [274, 154, "start"], state: [274, 170, "start"] },
    W: {
      a: [[78, 54], [180, 54]], b: [[260, 98], [260, 140]], c: [[260, 140], [260, 300]], d: [[260, 140], [100, 140], [100, 180]],
      e: [[100, 268], [100, 300], [260, 300]], f: [[260, 300], [260, 330]], g: [[260, 418], [260, 460]],
      h: [[180, 504], [118, 504]], i: [[82, 504], [40, 504], [40, 740], [100, 740], [100, 760]], j: [[100, 522], [100, 644], [180, 644]],
      k: [[100, 848], [100, 878]], l: [[260, 688], [260, 722], [352, 722], [352, 504], [340, 504]],
    },
    BASE: { c: [[260, 182], [260, 300]], d: [[218, 140], [100, 140], [100, 180]] },
    junctions: [[260, 300]],
    gate: { d: "M100 345 H115 A40 40 0 0 1 115 425 H100 Z", amp: [122, 391] },
    vplus: "M24 350 V420",
    t1: { src: [24, 362], p: [40, 362], ct: [68, 362], gateIn: [100, 362], openRot: -24, label: [30, 379, "start"], state: [62, 379, "start"], name: "Skill" },
    t2: { src: [24, 408], p: [40, 408], ct: [68, 408], gateIn: [100, 408], openRot: -24, label: [30, 425, "start"], state: [62, 425, "start"], name: "審查" },
    gOut: [[155, 385], [166, 385], [166, 460], [100, 460], [100, 486]],
    r1: { box: [82, 486, 36, 36], state: [76, 482, "end"] },
    notes: [[268, 240, "已有 DS", "start"], [272, 714, "設計迭代", "start"]],
  },
};

// AI 執行＝中性色標題列；設計師主導＝藍色標題列
const ROLE = { m1: "ai", m2: "me", m3: "ai", m4: "ai", m6: "me", m5: "ai" };
const MODS = {
  m1: ["01", "Claude 釐清需求"],
  m2: ["02", "建立 Design System"],
  m3: ["03", "Claude Design 探索"],
  m4: ["04", "Claude Code 原型實作"],
  m6: ["05", "審查調整"],
  m5: ["06", "設計交付"],
};
const INFO = {
  m1: ["01", "Claude 釐清需求", "把訪談逐字稿和競品資料交給 Claude，整理出痛點與機會，先把問題想清楚。"],
  m2: ["02", "建立 Design System", "色彩、字級、間距抽成 tokens，之後 AI 生成和程式實作都讀同一份來源。"],
  m3: ["03", "Claude Design 探索", "依需求和 tokens 一次生成多個版面方案後，挑選方向再收斂。"],
  m4: ["04", "Claude Code 原型實作", "讀取 tokens 和設計稿產生元件，並確認畫面能正常運作。"],
  m6: ["05", "審查調整", "標出問題的位置和原因，帶著具體回饋回到實作。"],
  m4b: ["04", "Claude Code 回饋修正", "依審查回饋修改後重新產出，再次確認畫面能正常運作。"],
  m5: ["06", "設計交付", "審查通過後整理交付與驗收文件。"],
};

/* ================= 繪圖工具 ================= */
const mk = (tag, attrs, parent, text) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  parent.appendChild(e);
  return e;
};
const dPath = (pts) => "M" + pts.map((p) => p.join(" ")).join(" L");
const txt = (parent, [x, y, anchor], cls, s) => mk("text", { x, y, class: cls, "text-anchor": anchor || "start" }, parent, s);
const rect = (parent, x, y, w, h, cls, extra = {}) => mk("rect", { x, y, width: w, height: h, class: cls, ...extra }, parent);


/* ================= 步驟模組 =================
   示意圖規則：統一放在內容區（左右內距 10、高 40、垂直置中），
   只用兩種素材：灰色骨架塊（圓角 2）與藍色線框；每張圖只有一個藍色重點，不放小字。 */
function drawModule(parent, mode, k, x, y, w, h) {
  const role = ROLE[k];
  const HH = 28;
  const g = mk("g", {}, parent);
  const [num, name] = MODS[k];
  rect(g, x, y, w, h, "m-base");
  const glow = rect(g, x, y, w, h, "m-on", { opacity: 0 });
  mk("line", { x1: x, y1: y + HH, x2: x + w, y2: y + HH, class: "m-line" }, g);
  const tint = rect(g, x, y, w, HH, role === "me" ? "hdr-me" : "hdr-ai", { opacity: 0 });
  const P = 2 * (w + h);
  const frameLit = rect(g, x, y, w, h, "m-lit");
  frameLit.style.strokeDasharray = `${P} ${P}`; frameLit.style.strokeDashoffset = P;
  const dim = mk("g", {}, g);
  txt(dim, [x + 9, y - 9], "t-num", num);
  const tDim = txt(dim, [x + 10, y + 19], "t-name", name);
  const tInv = txt(g, [x + 10, y + 19], role === "me" ? "t-name inv-me" : "t-name inv-ai", name);
  gsap.set(tInv, { opacity: 0 });
  const c = mk("g", {}, g);
  const handles = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([hx, hy]) => rect(g, hx - 4, hy - 4, 8, 8, "hd"));
  const M = { frameLit, dim, handles, tint, tInv, tDim, glow, P, bb: [x, y, w, h], anim: () => {} };

  // 內容區
  const X = x + 10, W = w - 20, CH = 40, Y = y + HH + Math.round((h - HH - CH) / 2);
  const sk = (xx, yy, ww, hh, cls = "skel2-f") => rect(c, xx, yy, ww, hh, cls, { rx: 2 });
  // 由左往右長出：直接補間寬度，不用 transform，避免控制點與骨架偏移
  const grow = (els, pos) => (t) => {
    const sub = gsap.timeline();
    els.forEach((el, i) => sub.fromTo(el, { attr: { width: 0 } }, { attr: { width: +el.getAttribute("width") }, duration: 0.22, ease: "power2.out" }, i * 0.06));
    t.add(sub, pos);
  };
  const fade = (els, pos) => (t) => t.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.06 }, pos);

  const T = (xx, yy, cls, str, anchor) => txt(c, [xx, yy, anchor], cls, str);
  // 打字效果：用數字補間控制顯示幾個字，往回捲也能倒退
  const type = (el, str, dur, pos) => (t) => {
    const o = { n: 0 };
    el.textContent = "";
    t.fromTo(o, { n: 0 }, { n: str.length, duration: dur, ease: "none", immediateRender: false,
      onUpdate: () => { el.textContent = str.slice(0, Math.round(o.n)); } }, pos);
  };

  if (k === "m1") {
    // 對話框：右邊使用者提問（實心），左邊 Claude 回覆（線框，先出現輸入中的三點）
    // 圓角框＋側邊三角：使用者的尾巴在右側，Claude 的在左側
    const bubble = (bx, by, bw, bh, side) => {
      const r = 5, my = by + bh / 2, t = 3.5, k = 5;
      const right = side === "r" ? `V${my - t} L${bx + bw + k} ${my} L${bx + bw} ${my + t} ` : "";
      const left = side === "l" ? `V${my + t} L${bx - k} ${my} L${bx} ${my - t} ` : "";
      return `M${bx + r} ${by} H${bx + bw - r} A${r} ${r} 0 0 1 ${bx + bw} ${by + r} ${right}V${by + bh - r} A${r} ${r} 0 0 1 ${bx + bw - r} ${by + bh} H${bx + r} A${r} ${r} 0 0 1 ${bx} ${by + bh - r} ${left}V${by + r} A${r} ${r} 0 0 1 ${bx + r} ${by} Z`;
    };
    const uw = Math.round(W * 0.5), aw = Math.round(W * 0.68);
    const ub = mk("path", { d: bubble(X + W - uw - 6, Y, uw, 15, "r"), class: "build-f" }, c);
    const ab = mk("path", { d: bubble(X + 6, Y + 21, aw, 18, "l"), class: "o-build" }, c);
    const dots = [0, 1, 2].map((i) => mk("circle", { cx: X + 16 + i * 7, cy: Y + 30, r: 2, class: "build-f" }, c));
    const lines = [rect(c, X + 14, Y + 28, aw * 0.6, 4, "hl", { rx: 2 })];
    M.anim = (t) => {
      t.fromTo(ub, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.2 })
        .fromTo(ab, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.2 }, "+=0.1")
        .fromTo(dots, { opacity: 0 }, { opacity: 1, duration: 0.1, stagger: 0.1 })
        .to(dots, { opacity: 0.3, duration: 0.1, stagger: 0.1, yoyo: true, repeat: 1 })
        .to(dots, { opacity: 0, duration: 0.1 });
      grow(lines)(t);
    };
  } else if (k === "m2") {
    // 字型與色彩：大字 Aa、字母表、一排色票
    const aa = T(X, Y + 30, "big-aa", "Aa");
    const cx = X + 50;
    const sws = ["build-f", "txt-f", "txt2-f", "skel2-f", "ok-fill"].map((f, i) => rect(c, cx + i * 15, Y + 1, 11, 11, f, { rx: 2 }));
    const abc = T(cx, Y + 28, "abc", "");
    const abc2 = T(cx, Y + 40, "abc sm", "");
    M.anim = (t) => {
      t.fromTo(aa, { opacity: 0 }, { opacity: 1, duration: 0.2 })
        .fromTo(sws, { opacity: 0 }, { opacity: 1, duration: 0.12, stagger: 0.05 }, "<");
      type(abc, "ABCDEFG", 0.35)(t);
      type(abc2, "abcdefg 0123", 0.35)(t);
    };
  } else if (k === "m3") {
    // 三種版面方案：大圖、格狀、清單；挑中間的方向
    const gap = 8, fw = (W - gap * 2) / 3;
    const frs = [0, 1, 2].map((i) => {
      const f = mk("g", {}, c), fx = X + i * (fw + gap), iw = fw - 10;
      rect(f, fx, Y, fw, CH, "o-guide", { rx: 2 });
      if (i === 0) { rect(f, fx + 5, Y + 5, iw, 16, "lt-f", { rx: 2 }); rect(f, fx + 5, Y + 25, iw * 0.7, 3, "lt2-f"); rect(f, fx + 5, Y + 31, iw * 0.45, 3, "lt2-f"); }
      if (i === 1) { const cw = (iw - 4) / 2; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b]) => rect(f, fx + 5 + a * (cw + 4), Y + 5 + b * 15, cw, 11, "lt-f", { rx: 2 })); }
      if (i === 2) { [0, 1, 2].forEach((r) => { rect(f, fx + 5, Y + 5 + r * 10, 7, 7, "lt-f", { rx: 1 }); rect(f, fx + 15, Y + 7 + r * 10, iw - 12, 3, "lt2-f"); }); }
      return f;
    });
    const pick = rect(c, X + fw + gap, Y, fw, CH, "o-build ok-stroke", { rx: 2, "stroke-width": 2 });
    M.anim = (t) => t.fromTo(frs, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.2, stagger: 0.1 })
      .fromTo([frs[0], frs[2]], { opacity: 1 }, { opacity: 0.35, duration: 0.15, immediateRender: false }, "+=0.1")
      .fromTo(pick, { opacity: 0 }, { opacity: 1, duration: 0.15 }, "<");
  } else if (k === "m4") {
    // 程式碼：逐行打出一個元件；右上兩格代表第幾輪
    const src = ["const Card = () => (", "  <Button", '    variant="primary"', '    size="lg" />'];
    const Ls = src.map((_, i) => T(X, Y + 7 + i * 10.5, i === 1 ? "mono b" : "mono", ""));
    Ls.forEach((el) => el.setAttribute("xml:space", "preserve"));
    const dotsBase = [0, 1].map((i) => rect(c, X + W - 16 + i * 10, Y, 6, 6, "skel2-f", { rx: 1 }));
    const dots = [0, 1].map((i) => rect(c, X + W - 16 + i * 10, Y, 6, 6, "build-f", { rx: 1, opacity: 0 }));
    M.anim = (t) => {
      t.fromTo(dots[0], { opacity: 0 }, { opacity: 1, duration: 0.1 });
      src.forEach((str, i) => type(Ls[i], str, str.length * 0.022)(t));
    };
    M.round2 = (t) => {
      t.fromTo(dots[1], { opacity: 0 }, { opacity: 1, duration: 0.15 });
      const o = { n: 0 }, a = src[2], b = '    variant="ghost"', keep = 4;
      t.fromTo(o, { n: 0 }, { n: 1, duration: 0.5, ease: "none", immediateRender: false,
        onUpdate: () => { Ls[2].textContent = o.n < 0.45 ? a.slice(0, Math.max(keep, Math.round(a.length - (a.length - keep) * o.n / 0.45))) : b.slice(0, Math.round(keep + (b.length - keep) * (o.n - 0.45) / 0.55)); } }, "<");
    };
  } else if (k === "m6") {
    // 待辦清單：核取方塊＋項目，逐項打勾並劃掉
    const rows = [0.62, 0.78, 0.5].map((f, i) => {
      const yy = Y + i * 14, bw = (W - 18) * f;
      const g = mk("g", {}, c);
      rect(g, X, yy, 10, 10, "o-build", { rx: 2 });
      const bar = rect(g, X + 17, yy + 3, bw, 4, "skel2-f", { rx: 2 });
      const ck = mk("path", { d: `M${X + 2.2} ${yy + 5} L${X + 4.4} ${yy + 7.4} L${X + 8} ${yy + 2.8}`, class: "o-build", "stroke-width": 1.6 }, g);
      ck.style.strokeDasharray = 10; ck.style.strokeDashoffset = 10;
      const st_ = mk("line", { x1: X + 15, y1: yy + 5, x2: X + 15, y2: yy + 5, class: "strike" }, g);
      return { g, ck, bar, st_, x2: X + 19 + bw };
    });
    M.anim = (t) => {
      t.fromTo(rows.map((r) => r.g), { opacity: 0, x: -4 }, { opacity: 1, x: 0, duration: 0.18, stagger: 0.08 });
      rows.forEach((r) => t.fromTo(r.ck, { strokeDashoffset: 10 }, { strokeDashoffset: 0, duration: 0.18 }, "+=0.08")
        .fromTo(r.st_, { attr: { x2: r.st_.getAttribute("x1") } }, { attr: { x2: r.x2 }, duration: 0.18 }, "<0.08")
        .fromTo(r.bar, { opacity: 1 }, { opacity: 0.6, duration: 0.12 }, "<"));
    };
  } else if (k === "m5") {
    // 設計交付：完成勾勾，旁邊三份交付文件（規格、元件、驗收）依序疊上
    const ccx = X + 14, ccy = Y + CH / 2;
    const circ = mk("circle", { cx: ccx, cy: ccy, r: 13, class: "o-build ok-stroke", transform: `rotate(-90 ${ccx} ${ccy})` }, c);
    const chk = mk("path", { d: `M${ccx - 6} ${ccy} L${ccx - 1.5} ${ccy + 4.5} L${ccx + 6} ${ccy - 4.5}`, class: "o-build ok-stroke", "stroke-width": 2 }, c);
    const fw = 22, fh = 26, gap = Math.min(14, (W - 40 - fw * 3) / 2);
    const docs = ["規格", "元件", "驗收"].map((lb, i) => {
      const fx = X + 40 + i * (fw + gap), fy = Y;
      const g = mk("g", {}, c);
      mk("path", { d: `M${fx} ${fy} H${fx + fw - 6} L${fx + fw} ${fy + 6} V${fy + fh} H${fx} Z`, class: "o-build" }, g);
      rect(g, fx + 4, fy + 10, fw - 8, 2.5, "hl", { rx: 1 });
      rect(g, fx + 4, fy + 16, (fw - 8) * 0.7, 2.5, "hl", { rx: 1 });
      txt(g, [fx + fw / 2, fy + fh + 16, "middle"], "mt dim", lb);
      return g;
    });
    const cl = 2 * Math.PI * 13;
    circ.style.strokeDasharray = cl; chk.style.strokeDasharray = 20;
    M.anim = (t) => t.fromTo(docs, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.18, stagger: 0.1 })
      .fromTo(circ, { strokeDashoffset: cl }, { strokeDashoffset: 0, duration: 0.35 })
      .fromTo(chk, { strokeDashoffset: 20 }, { strokeDashoffset: 0, duration: 0.2 });
  }
  return M;
}


let instance = 0;
export function initAiFlow(root) {
const $ = (id) => root.querySelector(`[data-ref="${id}"]`);
const stage = root, svg = $("svg"), cam = $("cam"), camInner = $("camInner"), jumpBtn = $("jump");
const reduceMQ = matchMedia("(prefers-reduced-motion: reduce)");
const haloId = `af-halo-${++instance}`;
root.style.setProperty("--af-halo", `url(#${haloId})`);
root.classList.add("af-ready");
/* ================= 狀態 ================= */
let mode, C, tl, st, steps, camScale = 1, camMaxY = 0, camH = 0;
let fxReady = false;
const isFree = () => reduceMQ.matches;

function camFollow(y) {
  if (mode !== "mob" || isFree()) return;
  gsap.set(camInner, { y: -Math.max(0, Math.min(y * camScale - camH * 0.42, camMaxY)) });
}
function placeJump() {
  // 桌機：開關底邊對齊流程圖最底的線；手機鏡頭視窗內貼齊底部
  if (mode === "mob") { jumpBtn.style.bottom = ""; return; }
  const gap = (C.vb[1] - diagBottom) * camScale;
  jumpBtn.style.bottom = Math.max(0, gap) + "px";
}
let diagBottom = 0;
function measureCam() {
  camScale = svg.getBoundingClientRect().width / C.vb[0];
  camH = cam.clientHeight;
  camMaxY = Math.max(0, C.vb[1] * camScale - camH);
  placeJump();
}
let lastKey = null;
function syncReadout() {
  const t = tl.time() + 1e-6;
  let idx = -1;
  for (let i = 0; i < steps.length; i++) if (steps[i].t <= t) idx = i;
  const key = idx < 0 ? steps[0].key : steps[idx].key;
  if (key !== lastKey) {
    lastKey = key;
    $("roStep").textContent = INFO[key][0];
    $("roTitle").textContent = INFO[key][1];
    $("roDesc").textContent = INFO[key][2];
  }
  const done = tl.progress() > 0.999;
  if (jumpBtn.getAttribute("aria-pressed") !== String(done)) {
    jumpBtn.setAttribute("aria-pressed", done);
    $("jumpT").textContent = done ? "回到起點" : "直接完成";
  }
}

/* ================= 建立電路與時間軸 ================= */
function build() {
  if (st) { st.kill(true); st = null; }
  if (tl) { tl.kill(); tl = null; }
  gsap.set(camInner, { y: 0 });
  mode = innerWidth < MOBILE_BP ? "mob" : "desk";
  C = LAYOUTS[mode];
  stage.dataset.mode = mode;
  stage.classList.toggle("free", isFree());
  const [VW, VH] = C.vb;
  svg.setAttribute("viewBox", `0 0 ${VW} ${VH}`);
  svg.textContent = "";
  // 光暈：柔和模糊外擴，只用在一次性的提醒效果
  const flt = mk("filter", { id: haloId, filterUnits: "userSpaceOnUse", x: -100, y: -100, width: 1600, height: 1300 }, mk("defs", {}, svg));
  mk("feGaussianBlur", { in: "SourceGraphic", stdDeviation: 3.5, result: "b" }, flt);
  const fm = mk("feMerge", {}, flt);
  mk("feMergeNode", { in: "b" }, fm); mk("feMergeNode", { in: "SourceGraphic" }, fm);
  const gW = mk("g", {}, svg), gC = mk("g", {}, svg), gM = mk("g", {}, svg), gTop = mk("g", {}, svg);

  // 導線
  const lit = {}, len = {}, tail = {}, TAIL = 46;
  for (const k in C.W) mk("path", { d: dPath(C.BASE[k] || C.W[k]), class: "w-base" }, gW);
  for (const k in C.W) {
    const p = mk("path", { d: dPath(C.W[k]), class: "w-lit" }, gW);
    const L = p.getTotalLength(); len[k] = L; lit[k] = p;
    p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = L;
    // 電流：一段會移動的亮尾巴（只在跑的時候看得到）
    const t = mk("path", { d: dPath(C.W[k]), class: "w-tail" }, gTop);
    t.style.strokeDasharray = `${TAIL} ${L + TAIL * 2}`; t.style.strokeDashoffset = TAIL; tail[k] = t;
  }
  const jds = C.junctions.map(([x, y]) => { rect(gW, x - 3, y - 3, 6, 6, "jd-base"); return rect(gW, x - 3, y - 3, 6, 6, "jd", { opacity: 0 }); });

  const dual = (tag, attrs) => { mk(tag, { ...attrs, class: "c-base" }, gC); return mk(tag, { ...attrs, class: "c-lit", opacity: 0 }, gC); };
  const levelPath = (pts) => { mk("path", { d: dPath(pts), class: "w-base" }, gC); return mk("path", { d: dPath(pts), class: "w-lit", opacity: 0 }, gC); };

  // START / END
  const S = C.start, E = C.end;
  const startLit = dual("circle", { cx: S.c[0], cy: S.c[1], r: S.r });
  const startRing = mk("circle", { cx: S.c[0], cy: S.c[1], r: S.r, class: "c-lit", opacity: 0 }, gC);
  txt(gC, [S.c[0], S.c[1] + 4, "middle"], "t-blbl", "START");
  mk("circle", { cx: E.c[0], cy: E.c[1], r: E.r, class: "c-base" }, gC);
  const endLit = mk("circle", { cx: E.c[0], cy: E.c[1], r: E.r, class: "c-end", opacity: 0 }, gC);
  txt(gC, [E.c[0], E.c[1] + 4, "middle"], "t-end", "END");

  // 開關：有 Design System？
  const s1 = C.s1;
  mk("circle", { cx: s1.yes[0], cy: s1.yes[1], r: 3.5, class: "c-base" }, gC);
  mk("circle", { cx: s1.no[0], cy: s1.no[1], r: 3.5, class: "c-base" }, gC);
  const s1Ring = mk("circle", { cx: s1.no[0], cy: s1.no[1], r: 3.5, class: "c-lit", opacity: 0 }, gC);
  const s1Lever = mk("g", {}, gC);
  mk("line", { x1: s1.p[0], y1: s1.p[1], x2: s1.yes[0], y2: s1.yes[1], class: "c-base", "stroke-linecap": "round", "stroke-width": 2.5 }, s1Lever);
  const s1LeverLit = mk("line", { x1: s1.p[0], y1: s1.p[1], x2: s1.yes[0], y2: s1.yes[1], class: "c-lit", "stroke-linecap": "round", "stroke-width": 2.5, opacity: 0 }, s1Lever);
  rect(gC, s1.p[0] - 4, s1.p[1] - 4, 8, 8, "hd");
  txt(gC, s1.label, "t-name", mode === "desk" ? "有 Design System？" : "有 DS？");
  const s1No = txt(gC, s1.state, "t-blbl", "否");
  gsap.set(s1No, { opacity: 0 });

  // 審查閘門：兩個開關 → & 閘 → 繼電器
  const gateLit = dual("path", { d: C.gate.d });
  mk("path", { d: C.vplus, class: "w-lit", opacity: 0.6 }, gC);
  const sw = {};
  for (const id of ["t1", "t2"]) {
    const T = C[id];
    const lvA = levelPath([T.src, T.p]), lvB = levelPath([T.ct, T.gateIn]);
    mk("circle", { cx: T.ct[0], cy: T.ct[1], r: 3, class: "c-base" }, gC);
    const lever = mk("g", {}, gC);
    mk("line", { x1: T.p[0], y1: T.p[1], x2: T.ct[0], y2: T.ct[1], class: "c-base", "stroke-width": 2.5, "stroke-linecap": "round" }, lever);
    const leverLit = mk("line", { x1: T.p[0], y1: T.p[1], x2: T.ct[0], y2: T.ct[1], class: "c-lit", "stroke-width": 2.5, "stroke-linecap": "round", opacity: 0 }, lever);
    rect(gC, T.p[0] - 3.5, T.p[1] - 3.5, 7, 7, "hd");
    txt(gC, T.label, "t-sm", T.name);
    const okT = txt(gC, T.state, "t-blbl ok-fill", "通過");
    const ngT = txt(gC, T.state, "t-blbl", "退回");
    sw[id] = { lvA, lvB, lever, leverLit, okT, ngT, T };
  }
  const gOut = levelPath(C.gOut);
  gsap.set([sw.t1.ngT, sw.t2.okT, sw.t1.okT, sw.t2.ngT], { opacity: 0 });
  gsap.set(sw.t2.lever, { rotation: sw.t2.T.openRot, svgOrigin: sw.t2.T.p.join(" ") });
  const R1 = C.r1.box;
  const r1Lit = dual("rect", { x: R1[0], y: R1[1], width: R1[2], height: R1[3] });
  // 繼電器內畫一個小箭頭表示切換方向
  const r1Arrow = mk("path", { d: `M${R1[0] + 11} ${R1[1] + R1[3] / 2} H${R1[0] + R1[2] - 11}`, class: "c-lit", opacity: 0.6 }, gC);
  const r1Err = txt(gC, C.r1.state, "t-blbl", "退回"), r1Pass = txt(gC, C.r1.state, "t-blbl ok-fill", "通過");
  gsap.set([r1Err, r1Pass], { opacity: 0 });

  C.notes.forEach(([x, y, s, a]) => txt(gC, [x, y, a], "t-lbl", s));

  const mods = {};
  for (const k in C.mods) mods[k] = drawModule(gM, mode, k, ...C.mods[k], C.mw, C.mh);
  // 光點：柔光外圈＋亮核心
  const head = mk("g", { opacity: 0 }, gTop);
  mk("circle", { r: 9, class: "head-halo" }, head);
  mk("circle", { r: 3.5, class: "head-core" }, head);
  const gateBB = gateLit.getBBox(), r1BB = r1Lit.getBBox();

  /* ---------- 時間軸 ---------- */
  steps = [];
  lastKey = null;
  { const b = svg.getBBox(); diagBottom = b.y + b.height; }
  tl = gsap.timeline({ paused: true, defaults: { ease: "none" }, onUpdate: syncReadout });
  const mark = (key) => steps.push({ t: tl.duration(), key });
  const on = (els, d = 0.2, pos) => tl.fromTo(els, { opacity: 0 }, { opacity: 1, duration: d }, pos);
  // 發亮提醒：不受捲動控制。電流（往下捲）經過該點時觸發一次，以固定時間播完，往回捲不觸發
  fxReady = false;
  const fire = (fn, pos) => tl.call(() => { if (fxReady && st && st.direction > 0) fn(); }, null, pos);
  const ripple = (bb, cls = "ripple", pos, times = 1) => {
    const [x, y, w, h] = bb;
    const r = rect(gTop, x, y, w, h, cls, { opacity: 0 });
    const at = (d) => ({ x: x - d, y: y - d, width: w + d * 2, height: h + d * 2 });
    fire(() => gsap.fromTo(r, { opacity: 1, attr: at(0) }, { opacity: 0, attr: at(14), duration: 0.55, ease: "power2.out" }), pos);
  };
  const ring = ([cx, cy], r0, cls = "ripple", pos, times = 1) => {
    const c = mk("circle", { cx, cy, r: r0, class: cls, opacity: 0 }, gTop);
    const play = () => gsap.fromTo(c, { opacity: 1, attr: { r: r0 } }, { opacity: 0, attr: { r: r0 + 14 }, duration: 0.55, ease: "power2.out" });
    fire(play, pos);
    return play;
  };
  // 開關接通／斷開時，刀片本身亮起光暈（跟著刀片角度），維持一段時間後淡出
  const glowLine = (T, cls = "glow-line") => {
    const g = mk("line", { x1: T.T.p[0], y1: T.T.p[1], x2: T.T.ct[0], y2: T.T.ct[1], class: cls, opacity: 0 }, T.lever);
    fire(() => gsap.fromTo(g, { opacity: 1 }, { opacity: 0, duration: 0.55, ease: "power2.out" }));
  };
  const travel = (k, draw = true) => {
    const p = lit[k], L = len[k], o = { d: 0 }, dur = Math.max(L / PX, 0.2);
    tl.set(head, { opacity: 1 });
    if (draw) tl.fromTo(p, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: dur });
    const tw = tail[k];
    tl.fromTo(o, { d: 0 }, { d: L, duration: dur, immediateRender: false, onUpdate() {
      tw.style.strokeDashoffset = TAIL - o.d;
      const pt = p.getPointAtLength(o.d);
      head.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
      camFollow(pt.y);
    } }, draw ? "<" : undefined);
    tl.set(head, { opacity: 0 });
    // 尾巴收進終點
    tl.fromTo(tw, { strokeDashoffset: TAIL - L }, { strokeDashoffset: -L, duration: 0.12, immediateRender: false });
  };
  const activate = (k) => {
    const M = mods[k];
    tl.fromTo(M.frameLit, { strokeDashoffset: M.P }, { strokeDashoffset: 0, duration: 0.45, ease: "power2.inOut" })
      .fromTo(M.handles, { opacity: 0 }, { opacity: 1, duration: 0.16, stagger: 0.03 }, "-=0.12")
      .fromTo(M.dim, { opacity: 0.45 }, { opacity: 1, duration: 0.25 }, "<")
      .fromTo(M.tint, { opacity: 0 }, { opacity: 1, duration: 0.25 }, "<")
      .fromTo(M.tInv, { opacity: 0 }, { opacity: 1, duration: 0.25 }, "<")
      .fromTo(M.tDim, { opacity: 1 }, { opacity: 0, duration: 0.25 }, "<");
    // 執行中：方塊點亮，內部動態跑完才回到正常樣式
    tl.fromTo(M.glow, { opacity: 0 }, { opacity: 1, duration: 0.12 }, "<");
    M.anim(tl);
    tl.to(M.glow, { opacity: 0, duration: 0.25 }, "+=0.15");
    ripple(M.bb, "ripple", "<");
  };

  mark("m1");
  on(startLit, 0.15);
  tl.fromTo(startRing, { opacity: 1, attr: { r: S.r } }, { opacity: 0, attr: { r: S.r + 14 }, duration: 0.4 }, "<");
  travel("a");
  activate("m1");
  travel("b");
  tl.fromTo(s1Lever, { rotation: 0 }, { rotation: s1.noRot, svgOrigin: s1.p.join(" "), duration: 0.3, ease: "back.out(2)" });
  on([s1LeverLit, s1Ring, s1No], 0.15, "<");
  travel("d");
  mark("m2"); activate("m2");
  travel("e"); on(jds[0], 0.05);
  travel("f");
  mark("m3"); activate("m3");
  travel("g"); if (jds[1]) on(jds[1], 0.05);
  mark("m4"); activate("m4");
  travel("h");
  on([r1Lit, sw.t1.lvA, sw.t1.lvB, sw.t1.leverLit, sw.t2.lvA, sw.t1.okT, sw.t2.ngT], 0.2);
  // 檢查：兩條線的開關（檢查接通、審查斷開）亮起
  glowLine(sw.t1); glowLine(sw.t2);
  on(r1Err, 0.15);
  travel("j"); if (jds[2]) on(jds[2], 0.05, "<");
  mark("m6"); activate("m6");
  travel("l");
  mark("m4b");
  tl.fromTo(mods.m4.glow, { opacity: 0 }, { opacity: 1, duration: 0.12 });
  mods.m4.round2(tl);
  tl.to(mods.m4.glow, { opacity: 0, duration: 0.25 }, "+=0.15");
  ripple(mods.m4.bb, "ripple", "<");
  glowLine(sw.t2, "glow-line ok-stroke");
  tl.fromTo(sw.t2.lever, { rotation: sw.t2.T.openRot }, { rotation: 0, svgOrigin: sw.t2.T.p.join(" "), duration: 0.3, ease: "back.out(2)", immediateRender: false });
  on([sw.t2.leverLit, sw.t2.lvB], 0.2, "<");
  tl.to(sw.t2.ngT, { opacity: 0, duration: 0.1 }, "<").fromTo(sw.t2.okT, { opacity: 0 }, { opacity: 1, duration: 0.1 });
  travel("h", false);
  on([gateLit, gOut], 0.25);
  tl.to(r1Err, { opacity: 0, duration: 0.1 }).fromTo(r1Pass, { opacity: 0 }, { opacity: 1, duration: 0.1 });
  // 通過：審查開關接通時以確認色亮起
  travel("i");
  mark("m5"); activate("m5");
  travel("k");
  on(endLit, 0.25);
  ring(E.c, E.r, "ripple", "<");
  tl.to({}, { duration: 0.4 });

  syncReadout();
  if (isFree()) { tl.progress(1); return; }
  // 固定導覽列會蓋住畫面頂端，釘住位置要扣掉它
  const navH = () => document.querySelector(".nav")?.getBoundingClientRect().height ?? 0;
  st = ScrollTrigger.create({
    trigger: $("pinWrap"),
    pin: true,
    start: () => (mode === "mob" ? `top top+=${navH()}` : `center ${Math.round((innerHeight + navH()) / 2)}`),
    end: () => "+=" + Math.round(innerHeight * LEN_FACTOR * (mode === "mob" ? 1.2 : 1)),
    scrub: 1,
    animation: tl,
    invalidateOnRefresh: true,
    onRefresh: measureCam,
  });
  measureCam();
  fxReady = true;
}

/* ================= 重建與控制 ================= */
let rt, lastMode = innerWidth < MOBILE_BP ? "mob" : "desk";
const onResize = () => {
  clearTimeout(rt);
  rt = setTimeout(() => {
    const m = innerWidth < MOBILE_BP ? "mob" : "desk";
    if (m !== lastMode) { lastMode = m; build(); ScrollTrigger.refresh(); }
  }, 150);
};
addEventListener("resize", onResize);
reduceMQ.addEventListener?.("change", () => { build(); ScrollTrigger.refresh(); });

// 電器開關：直接顯示，不跑動態。未完成 → 直接跳到完成狀態；已完成 → 直接回到起點
jumpBtn.addEventListener("click", () => {
  if (!st) return;
  const done = tl.progress() > 0.999;
  fxReady = false;
  st.scroll(done ? st.start + 1 : st.end);
  st.update();
  const tw = st.getTween && st.getTween();
  if (tw) tw.progress(1);
  tl.progress(done ? 0 : 1);
  requestAnimationFrame(() => { fxReady = true; });
});

build();
document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
