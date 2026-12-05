/* =========================================================
   EDIT YOUR DETAILS HERE — every link on the page uses these
   ========================================================= */
const CONFIG = {
  email: "thamaraiselvank01@gmail.com",
  linkedin: "https://www.linkedin.com/in/thamaraiselvan-k/",
  github: "https://github.com/thamaraiselvank",
  projects: {
    cli: "https://github.com/thamaraiselvank/ai_cli_tool",
    npm: "https://www.npmjs.com/package/jarvis-code",
    rag: "https://github.com/thamaraiselvank/ai-rag-chat",
    finance: "https://github.com/thamaraiselvank/Finance_Tracker_Mobile_App",
  },
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- Apply config to links ---------- */
$$("[data-link]").forEach((a) => {
  const key = a.dataset.link;
  if (key === "email") {
    a.href = `mailto:${CONFIG.email}`;
    const label = $("span", a);
    if (label) label.textContent = CONFIG.email;
  } else if (key.startsWith("project-")) {
    a.href = CONFIG.projects[key.slice(8)] || CONFIG.github;
  } else if (CONFIG[key]) {
    a.href = CONFIG[key];
  }
});
$("#year").textContent = new Date().getFullYear();

/* ---------- Toast ---------- */
const toast = $("#toast");
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}
async function copyText(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(`✓ ${label} copied`);
  } catch {
    showToast(text);
  }
}
$("#copyEmail").addEventListener("click", () => copyText(CONFIG.email, "Email"));
$$("[data-copy]").forEach((b) => b.addEventListener("click", () => copyText(b.dataset.copy, "Install command")));

/* =========================================================
   Neural field — nodes drift, connect, and fire signals.
   The cursor acts as a live neuron that pulls nearby nodes.
   ========================================================= */
(function neuralField() {
  const canvas = $("#neural");
  const ctx = canvas.getContext("2d");
  const hero = $(".hero");
  let w, h, dpr, nodes = [], pulses = [], running = true, raf;
  const mouse = { x: -9999, y: -9999, active: false };
  const LINK = 150, MOUSE_R = 200;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth;
    h = hero.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(120, Math.floor((w * h) / 13000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.4 + 0.6,
    }));
    pulses = [];
  }

  function spawnPulse() {
    const a = nodes[(Math.random() * nodes.length) | 0];
    let best = null, bestD = LINK;
    for (const b of nodes) {
      if (b === a) continue;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < bestD && Math.random() > 0.3) { best = b; bestD = d; }
    }
    if (best) pulses.push({ a, b: best, t: 0, speed: 0.012 + Math.random() * 0.02 });
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);

    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
      if (mouse.active) {
        const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
        if (d < MOUSE_R && d > 30) { n.x += (dx / d) * 0.35; n.y += (dy / d) * 0.35; }
      }
    }

    // edges
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < LINK * LINK) {
          const alpha = (1 - Math.sqrt(d2) / LINK) * 0.22;
          ctx.strokeStyle = `rgba(165,180,255,${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      if (mouse.active) {
        const d = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (d < MOUSE_R) {
          ctx.strokeStyle = `rgba(124,247,212,${(1 - d / MOUSE_R) * 0.5})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
    }

    // nodes
    for (const n of nodes) {
      const near = mouse.active && Math.hypot(n.x - mouse.x, n.y - mouse.y) < MOUSE_R;
      ctx.fillStyle = near ? "rgba(124,247,212,0.95)" : "rgba(236,237,242,0.55)";
      ctx.beginPath(); ctx.arc(n.x, n.y, near ? n.r + 0.8 : n.r, 0, Math.PI * 2); ctx.fill();
    }

    // signal pulses
    if (Math.random() < 0.08 && pulses.length < 18) spawnPulse();
    pulses = pulses.filter((p) => (p.t += p.speed) < 1);
    for (const p of pulses) {
      const x = p.a.x + (p.b.x - p.a.x) * p.t;
      const y = p.a.y + (p.b.y - p.a.y) * p.t;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 8);
      g.addColorStop(0, "rgba(124,247,212,0.9)");
      g.addColorStop(1, "rgba(124,247,212,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
    }

    if (running) raf = requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", () => { resize(); if (reduceMotion) frame(); });
  hero.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.active = true;
  });
  hero.addEventListener("pointerleave", () => { mouse.active = false; });

  if (reduceMotion) { running = false; frame(); return; }
  new IntersectionObserver(([entry]) => {
    const visible = entry.isIntersecting;
    if (visible && !running) { running = true; frame(); }
    else if (!visible) { running = false; cancelAnimationFrame(raf); }
  }).observe(hero);
  frame();
})();

/* ---------- Hero typewriter ---------- */
(function rotator() {
  const el = $("#rotator");
  const lines = [
    "fine-tuning open-source LLMs for real use cases",
    "embedding AI into everyday workflows",
    "shipping jarvis, an AI coding agent on npm",
    "shipping full-stack apps with FastAPI + React",
    "automating the repetitive, so people don't have to",
    "building mobile & desktop apps people enjoy",
  ];
  if (reduceMotion) { el.textContent = lines[0]; return; }
  let i = 0, c = 0, deleting = false;
  (function tick() {
    const full = lines[i];
    c += deleting ? -1 : 1;
    el.textContent = full.slice(0, c);
    let delay = deleting ? 22 : 48;
    if (!deleting && c === full.length) { deleting = true; delay = 1800; }
    else if (deleting && c === 0) { deleting = false; i = (i + 1) % lines.length; delay = 350; }
    setTimeout(tick, delay);
  })();
})();

/* ---------- Scroll reveal + counters ---------- */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    revealObs.unobserve(e.target);
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach((el, i) => {
  // small stagger for siblings in grids
  const parent = el.parentElement;
  const idx = [...parent.children].filter((c) => c.classList.contains("reveal")).indexOf(el);
  if (parent.matches(".cards, .skills, .hero-inner")) el.style.transitionDelay = `${idx * 0.08}s`;
  revealObs.observe(el);
});

function countUp(el, to, duration = 1400, format = (v) => v) {
  if (reduceMotion) { el.textContent = format(to); return; }
  const start = performance.now();
  (function step(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = format(Math.round(to * eased));
    if (p < 1) requestAnimationFrame(step);
  })(start);
}
$$("[data-count]").forEach((el) => {
  new IntersectionObserver(([e], obs) => {
    if (e.isIntersecting) { countUp(el, +el.dataset.count, 1200, (v) => v + (el.dataset.suffix || "")); obs.disconnect(); }
  }).observe(el);
});

/* ---------- Spotlight follow ---------- */
$$(".spot").forEach((el) => {
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
});

/* ---------- Magnetic buttons ---------- */
if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
  $$(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transition = "transform .6s cubic-bezier(.22,1,.36,1)";
      el.style.transform = "";
      setTimeout(() => (el.style.transition = ""), 600);
    });
  });
}

/* ---------- Nav: hide on scroll down, progress, active link ---------- */
(function navBehaviour() {
  const nav = $(".nav");
  const bar = $(".progress");
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    nav.classList.toggle("hide", y > lastY && y > 300);
    nav.classList.toggle("scrolled", y > 30);
    lastY = y;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }, { passive: true });

  const links = $$(".nav-links a");
  const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${e.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => sectionObs.observe(s));
})();

/* =========================================================
   Project visuals
   ========================================================= */

/* CLI agent demo — types out a fake agent session on loop */
(function cliDemo() {
  const out = $("#cliDemo");
  const script = [
    ["c-user", "$ jarvis\n", 0],
    ["c-dim", "  jarvis 0.1 · model: groq (free tier) · /help for commands\n\n", 0],
    ["c-user", "› add input validation to the signup API\n", 22],
    ["c-vio", "● search  \"signup\" → app/routes/auth.py\n", 0],
    ["c-vio", "● read    app/schemas/user.py\n", 0],
    ["c-acc", "● edit    app/schemas/user.py\n", 0],
    ["c-del", "  - email: str\n", 0],
    ["c-add", "  + email: EmailStr\n  + password: constr(min_length=8)\n", 0],
    ["c-warm", "  ? Apply this change? (y/n) y\n", 0],
    ["c-acc", "● run     pytest\n", 0],
    ["c-ok", "  ✓ 14 passed in 1.82s\n", 0],
    ["c-user", "Done — 1 file changed, all tests green.", 0],
  ];
  let timer, playing = false;

  function play() {
    if (playing) return;
    playing = true;
    out.innerHTML = "";
    let line = 0;
    (function nextLine() {
      if (line >= script.length) { timer = setTimeout(() => { playing = false; play(); }, 3500); return; }
      const [cls, text, typeSpeed] = script[line++];
      const span = document.createElement("span");
      if (cls) span.className = cls;
      out.appendChild(span);
      if (typeSpeed && !reduceMotion) {
        let c = 0;
        (function type() {
          span.textContent = text.slice(0, ++c);
          if (c < text.length) timer = setTimeout(type, typeSpeed);
          else timer = setTimeout(nextLine, 400);
        })();
      } else {
        span.textContent = text;
        timer = setTimeout(nextLine, reduceMotion ? 0 : 260);
      }
    })();
  }
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) play();
    else { clearTimeout(timer); playing = false; }
  }, { threshold: 0.3 }).observe(out);
})();

/* RAG chat — typing → answer with citation, on loop */
(function chatDemo() {
  const vis = $(".vis-chat");
  let loop;
  new IntersectionObserver(([e]) => {
    clearInterval(loop);
    if (!e.isIntersecting) return;
    const cycle = () => {
      vis.classList.remove("answered");
      setTimeout(() => vis.classList.add("answered"), 1600);
    };
    cycle();
    loop = setInterval(cycle, 6000);
  }, { threshold: 0.3 }).observe(vis);
})();

/* Finance phone — bars grow, amount counts up */
(function phoneDemo() {
  const vis = $(".vis-phone");
  const spend = $("#spend");
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    vis.classList.add("in");
    countUp(spend, 48250, 1600, (v) => v.toLocaleString("en-IN"));
    obs.disconnect();
  }, { threshold: 0.4 }).observe(vis);
})();

/* =========================================================
   Interactive terminal
   ========================================================= */
(function terminal() {
  const body = $("#termBody");
  const out = $("#termOut");
  const form = $("#termForm");
  const input = $("#termInput");
  const history = [];
  let hIdx = 0;

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const link = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;

  const commands = {
    help: () => `<span class="t-dim">Available commands:</span>
  <span class="t-acc">whoami</span>       who I am
  <span class="t-acc">skills</span>       my technical toolkit
  <span class="t-acc">experience</span>   where I've worked
  <span class="t-acc">projects</span>     things I've built
  <span class="t-acc">ai</span>           what I do with AI
  <span class="t-acc">contact</span>      how to reach me
  <span class="t-acc">install</span>      try my AI coding agent
  <span class="t-acc">hire</span>         ;)
  <span class="t-acc">clear</span>        clear the screen`,

    whoami: () => `<span class="t-acc">Thamarai Selvan K</span>
Full-stack &amp; AI software engineer · 4+ years
I build AI-embedded solutions across web, mobile and desktop —
turning traditional workflows into simple, intelligent products.`,

    skills: () => `<span class="t-vio">interface </span> React · TypeScript · JavaScript · Tailwind CSS
<span class="t-vio">mobile    </span> Flutter · Dart · Android · iOS · desktop apps
<span class="t-vio">ai        </span> LLM fine-tuning · open-source LLMs · prompt engineering · RAG · agents · LangChain · MCP
<span class="t-vio">services  </span> Python · FastAPI · Node.js · REST APIs · automation
<span class="t-vio">data      </span> PostgreSQL · pgvector · MongoDB
<span class="t-vio">infra     </span> Docker · AWS · GCP · Cloud Run · Azure`,

    experience: () => `<span class="t-acc">2025 → now </span> Software Engineer @ Astreya
             AI-embedded full-stack solutions, LLM fine-tuning, automation
<span class="t-acc">2022 → 2025</span> Software Engineer @ LTIMindtree
             Full-stack, mobile & desktop apps, process automation`,

    projects: () => `<span class="t-warm">01</span> Jarvis       — agentic coding CLI on free & local models   ${link(CONFIG.projects.npm, "npm")} · ${link(CONFIG.projects.cli, "github")}
<span class="t-warm">02</span> AI RAG Chat  — chat with your PDFs & docs, pgvector search    ${link(CONFIG.projects.rag, "github")}
<span class="t-warm">03</span> Finverse     — Flutter personal-finance app with AI advisor   ${link(CONFIG.projects.finance, "github")}`,

    ai: () => `• Fine-tuning open-source LLMs on curated datasets
• Prompt engineering for reliable, domain-specific outputs
• Retrieval-augmented generation over private knowledge (pgvector, LangChain)
• Agentic tools, like Jarvis, my coding agent with MCP support
• Embedding AI into existing products to make them easier to use`,

    contact: () => `email     ${link(`mailto:${CONFIG.email}`, esc(CONFIG.email))}
linkedin  ${link(CONFIG.linkedin, "linkedin")}
github    ${link(CONFIG.github, "github")}`,

    install: () => `<span class="t-dim"># Jarvis, my agentic coding CLI (Node.js 22+)</span>
<span class="t-acc">$</span> npm install -g jarvis-code
<span class="t-acc">$</span> jarvis
<span class="t-dim">→</span> ${link(CONFIG.projects.npm, "npmjs.com/package/jarvis-code")}`,

    hire: () => `<span class="t-acc">✓ Great choice.</span> Initiating handshake…
Send a note to ${link(`mailto:${CONFIG.email}`, esc(CONFIG.email))} — I usually reply within a day.`,

    sudo: () => `<span class="t-err">Nice try.</span> But you can just ask nicely — type <span class="t-acc">hire</span>.`,
    ls: () => `about.md  experience.log  projects/  stack.json`,
    pwd: () => `/home/thamarai/portfolio`,
    date: () => new Date().toString(),
    echo: (args) => esc(args.join(" ")),
  };

  function print(html) {
    const div = document.createElement("div");
    div.innerHTML = html;
    out.appendChild(div);
  }

  function run(raw) {
    const line = raw.trim();
    print(`<span class="t-cmd"><b>›</b> ${esc(line)}</span>`);
    if (!line) return;
    history.push(line); hIdx = history.length;
    const [cmd, ...args] = line.split(/\s+/);
    const key = cmd.toLowerCase();
    if (key === "clear" || key === "cls") { out.innerHTML = ""; return; }
    const fn = commands[key];
    print(fn ? fn(args) : `<span class="t-err">command not found:</span> ${esc(cmd)} <span class="t-dim">— try 'help'</span>`);
    print("&nbsp;");
    body.scrollTop = body.scrollHeight;
  }

  print(`<span class="t-dim">Welcome to thamarai-os v4.0 — type</span> <span class="t-acc">help</span> <span class="t-dim">to see what I can tell you.</span>`);
  print("&nbsp;");

  form.addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && hIdx > 0) { input.value = history[--hIdx]; e.preventDefault(); }
    if (e.key === "ArrowDown") { hIdx = Math.min(hIdx + 1, history.length); input.value = history[hIdx] || ""; e.preventDefault(); }
    if (e.key === "Tab") {
      e.preventDefault();
      const match = Object.keys(commands).find((c) => c.startsWith(input.value.toLowerCase()));
      if (match && input.value) input.value = match;
    }
  });
  body.addEventListener("click", () => input.focus({ preventScroll: true }));
  $$("#termChips button").forEach((b) => b.addEventListener("click", () => { run(b.dataset.cmd); input.focus({ preventScroll: true }); }));
})();

/* =========================================================
   Stack: a "request" travels through each layer in turn
   ========================================================= */
(function stackFlow() {
  const stack = $("#stack");
  const packet = $("#packet");
  const rail = $(".stack-rail");
  const layers = $$(".layer", stack);
  let idx = 0, timer, hovering = false;

  function activate(i) {
    layers.forEach((l, j) => l.classList.toggle("active", j === i));
    const l = layers[i];
    const y = l.offsetTop + l.offsetHeight / 2 - rail.offsetTop - 6;
    packet.style.transform = `translateY(${y}px)`;
  }
  function start() {
    clearInterval(timer);
    if (reduceMotion) return;
    timer = setInterval(() => { if (!hovering) activate((idx = (idx + 1) % layers.length)); }, 1700);
  }
  layers.forEach((l, i) => {
    l.addEventListener("pointerenter", () => { hovering = true; activate((idx = i)); });
    l.addEventListener("pointerleave", () => { hovering = false; });
  });
  window.addEventListener("resize", () => activate(idx));
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { activate(idx); start(); } else clearInterval(timer);
  }, { threshold: 0.2 }).observe(stack);
})();
