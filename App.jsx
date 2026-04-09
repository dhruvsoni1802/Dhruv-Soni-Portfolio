import { useState, useEffect, useRef, useCallback } from 'react'

// ─── Data ─────────────────────────────────────────────────────────────────

const WORK = [
  {
    role: 'Software Engineering Intern',
    company: 'Gigamon Inc',
    period: 'May 2025 – Present',
    location: 'Santa Clara, CA',
    bullets: [
      'Built a packet metadata exporter in C using Avro schema registry to serialize and transmit data via UDP tunnelling.',
      'Developed a Go-based ingestor to deserialize and insert metadata into ClickHouse for upstream processing in Kafka.',
      'Designed Linux kernel-space packet processing pipelines using eBPF performing Layer 2–4 parsing at 13.6M packets/sec.',
      'Engineered multi-threaded session management with per-CPU hash maps and lock-free concurrency via epoll notifications.',
    ],
    tags: ['C', 'Go', 'eBPF', 'ClickHouse', 'Kafka'],
  },
  {
    role: 'Founding Engineer',
    company: 'Fireproof Storage',
    period: 'May 2023 – July 2024',
    location: 'Remote',
    bullets: [
      'Led development of an AWS connector (Lambda + API Gateway) enabling persistent storage via S3 and DynamoDB.',
      'Built WebSocket sync layer for real-time client updates and multi-stage data compaction pipeline.',
      'Achieved sub-100ms system latency in production by merging incremental writes into verified snapshots.',
      'Built a Chrome Extension that made database debugging 90% faster via real-time query visualization.',
    ],
    tags: ['AWS', 'Lambda', 'DynamoDB', 'WebSockets', 'JavaScript'],
  },
  {
    role: 'Software Developer Intern',
    company: 'Motorola Solutions',
    period: 'May 2022 – November 2022',
    location: 'Bangalore, India',
    bullets: [
      'Deployed a full-stack access review platform automating licensed software access, reducing manual approvals by 60%.',
      'Generated real-time immutable audit logs for compliance monitoring by IT Admins.',
      'Integrated static analysis tools into CI/CD pipeline to automatically scan PRs for code quality and security issues.',
    ],
    tags: ['Full-Stack', 'CI/CD', 'Static Analysis'],
  },
]

const PROJECTS = [
  {
    num: '01',
    title: 'AgentForge',
    desc: 'Open-source SDK for deploying and managing AI agents at scale. Provides orchestration primitives, agent lifecycle management, and a unified runtime for multi-agent workflows.',
    tags: ['Python', 'AI Agents', 'SDK', 'Orchestration'],
    url: 'https://github.com/dhruvsoni1802/AgentForge',
  },
  {
    num: '02',
    title: 'Browser Query AI',
    desc: 'Scalable browser automation managing concurrent Chrome sessions via CDP. LangGraph + Ollama LLM converts natural language to multi-step browser workflows via SSE.',
    tags: ['Python', 'LangGraph', 'Go', 'Redis', 'CDP'],
    url: 'https://github.com/dhruvsoni1802/Browser-Query-AI-Infrastructure',
  },
  {
    num: '03',
    title: 'Distributed Key-Value Store',
    desc: 'Fault-tolerant KV store handling 5000+ req/sec with consistent hashing, heartbeat failover, Kubernetes orchestration, and Redis LRU caching.',
    tags: ['Go', 'Docker', 'Kubernetes', 'Ansible', 'Redis'],
    url: 'https://github.com/dhruvsoni1802/KV-Store',
  },
  {
    num: '04',
    title: 'MapReduce',
    desc: 'Distributed MapReduce framework in Go modeled after the Google paper. A coordinator schedules tasks and handles worker failure; workers execute map and reduce phases concurrently.',
    tags: ['Go', 'Distributed Systems', 'Concurrency'],
    url: 'https://github.com/dhruvsoni1802/MapReduce',
  },
  {
    num: '05',
    title: 'NCTorrent',
    desc: 'Distributed BitTorrent-like P2P file sharing protocol built from scratch in Go. Custom wire protocol, chunk-based transfer, peer discovery, and NAT traversal without a central server.',
    tags: ['Go', 'P2P', 'Networking', 'Protocol Design'],
    url: 'https://github.com/dhruvsoni1802/NCTorrent',
  },
  {
    num: '06',
    title: 'Raft Consensus',
    desc: 'Ground-up implementation of the Raft consensus protocol in Go — leader election, log replication, and membership changes with linearizable reads and snapshotting.',
    tags: ['Go', 'Consensus', 'Distributed Systems'],
    url: 'https://github.com/dhruvsoni1802/RAFT',
  },
  {
    num: '07',
    title: 'PhantomEngine',
    desc: 'Multiplayer SDL-based game engine in C++ with ZeroMQ pub-sub networking. 6x network performance via binary serialization, thread-safe physics, and stack-based object pooling.',
    tags: ['C++', 'SDL', 'ZeroMQ', 'Multithreading'],
    url: 'https://github.com/dhruvsoni1802/PhantomEngine',
  },
  {
    num: '08',
    title: 'Xinu OS Kernel',
    desc: 'Kernel-level process scheduling with epoch-based Linux 2.2 scheduling, custom syscall tracer, demand paging, and priority inheritance reader-writer locks.',
    tags: ['C', 'OS', 'Kernel', 'Scheduling'],
    url: null,
  },
]

const SKILLS = {
  Languages: ['C', 'Go', 'JavaScript', 'Python', 'C++', 'Java', 'TypeScript', 'SQL'],
  Frameworks: ['React', 'Node.js', 'Express.js', 'FastAPI', 'LangGraph'],
  Databases: ['PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'ClickHouse'],
  'Cloud & DevOps': ['AWS', 'Docker', 'Kubernetes', 'Ansible', 'GitHub Actions', 'Kafka'],
}

const TERMINAL_CMDS = {
  help: `available commands:
  whoami         who is dhruv
  ls             list projects
  cat resume     key facts
  ping dhruv     send a packet
  clear          clear the screen
  exit           close terminal`,

  whoami: `dhruv bhaskar soni
  ────────────────────────────────────────
  ms computer science @ nc state  gpa 4.0
  b.tech it @ charusat            9.86/10

  currently @ gigamon  --  eBPF packet pipelines
  building systems close to the metal since 2020
  open to: backend, infra, distributed systems roles`,

  ls: `drwxr-xr-x  agentforge/
drwxr-xr-x  browser-query-ai/
drwxr-xr-x  distributed-kv/
drwxr-xr-x  mapreduce/
drwxr-xr-x  nctorrent/
drwxr-xr-x  raft/
drwxr-xr-x  phantomengine/
drwxr-xr-x  xinu-kernel/`,

  'cat resume': `name      Dhruv Bhaskar Soni
email     dhruvsoni1802@gmail.com
location  Raleigh, NC

experience
  gigamon      2025-now    eBPF · Go · C · ClickHouse · Kafka
  fireproof    2023-2024   AWS · WebSockets · DynamoDB · S3
  motorola     2022        full-stack · CI/CD · static analysis

education
  nc state  ms cs    2024-2026   4.0/4.0
  charusat  b.tech   2020-2024   9.86/10   gold medalist`,

  'ping dhruv': `PING dhruvsoni1802@gmail.com
64 bytes: icmp_seq=1 ttl=64 time=0.1ms
64 bytes: icmp_seq=2 ttl=64 time=0.1ms
64 bytes: icmp_seq=3 ttl=64 time=0.1ms
^C
3 packets transmitted, 3 received, 0% packet loss
dhruv will respond.`,
}

// ─── Hooks ────────────────────────────────────────────────────────────────

function useInView(threshold = 0.1) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setInView(true) },
      { threshold }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [threshold])
  return [ref, inView]
}

function FadeIn({ children, delay = 0, className = '' }) {
  const [ref, inView] = useInView()
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

// Scramble text — resolves glyphs to real chars over time
const GLYPHS = '0123456789ABCDEF'

function ScrambleText({ text, delay = 0, className = '' }) {
  const [output, setOutput] = useState(() =>
    text.split('').map(c => (c === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join('')
  )
  const [active, setActive] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setActive(true), delay)
    return () => clearTimeout(t)
  }, [delay])

  useEffect(() => {
    if (!active) return
    let step = 0
    const steps = text.length * 4
    const id = setInterval(() => {
      step++
      const resolved = Math.floor((step / steps) * text.length)
      setOutput(
        text.split('').map((c, i) => {
          if (i <= resolved) return c
          if (c === ' ') return ' '
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        }).join('')
      )
      if (step >= steps) { setOutput(text); clearInterval(id) }
    }, 25)
    return () => clearInterval(id)
  }, [active, text])

  return <span className={className}>{output}</span>
}

// ─── Particle network (hero background) ──────────────────────────────────

function ParticleField() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let raf
    const mouse = { x: -9999, y: -9999 }

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const N = 38
    const pts = Array.from({ length: N }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
    }))

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
    }
    window.addEventListener('mousemove', onMove)

    const LINK = 130
    const REPEL = 90
    const FORCE = 0.012

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      pts.forEach(p => {
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const d = Math.hypot(dx, dy)
        if (d < REPEL && d > 0) { p.vx += (dx / d) * FORCE; p.vy += (dy / d) * FORCE }
        p.vx *= 0.98; p.vy *= 0.98
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0
      })

      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y)
          if (d < LINK) {
            ctx.strokeStyle = `rgba(184,255,87,${(1 - d / LINK) * 0.12})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(pts[i].x, pts[i].y)
            ctx.lineTo(pts[j].x, pts[j].y)
            ctx.stroke()
          }
        }
        ctx.fillStyle = 'rgba(184,255,87,0.25)'
        ctx.beginPath()
        ctx.arc(pts[i].x, pts[i].y, 1.5, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(tick)
    }
    tick()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
}

// ─── 3-D tilt wrapper ─────────────────────────────────────────────────────

function TiltCard({ children, className = '' }) {
  const ref = useRef(null)

  const onMove = (e) => {
    const el = ref.current
    if (!el) return
    const { left, top, width, height } = el.getBoundingClientRect()
    const x = (e.clientX - left) / width - 0.5
    const y = (e.clientY - top) / height - 0.5
    el.style.transition = 'transform 0ms'
    el.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateZ(6px)`
  }

  const onLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.transition = 'transform 500ms cubic-bezier(0.23, 1, 0.32, 1)'
    el.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateZ(0)'
  }

  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} className={className}>
      {children}
    </div>
  )
}

// ─── Terminal ─────────────────────────────────────────────────────────────

function Terminal({ onClose }) {
  const [history, setHistory] = useState([
    { type: 'system', text: 'dhruv-soni -- portfolio terminal' },
    { type: 'dim', text: 'type "help" to see available commands. press esc to exit.' },
  ])
  const [input, setInput] = useState('')
  const [cmdHistory, setCmdHistory] = useState([])
  const [histIdx, setHistIdx] = useState(-1)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [history])
  useEffect(() => { inputRef.current?.focus() }, [])

  const run = useCallback((raw) => {
    const cmd = raw.trim().toLowerCase()
    const next = [...history, { type: 'input', text: `> ${raw.trim() || ''}` }]
    if (raw.trim()) setCmdHistory(p => [raw.trim(), ...p])
    setHistIdx(-1)

    if (!cmd) { setHistory(next); setInput(''); return }
    if (cmd === 'clear') { setHistory([{ type: 'dim', text: 'cleared.' }]); setInput(''); return }
    if (cmd === 'exit') { onClose(); return }

    const out = TERMINAL_CMDS[cmd]
    if (out) next.push({ type: 'output', text: out })
    else next.push({ type: 'err', text: `command not found: ${cmd}. try "help"` })

    setHistory(next)
    setInput('')
  }, [history, onClose])

  const handleKey = (e) => {
    if (e.key === 'Enter') { run(input); return }
    if (e.key === 'Escape') { onClose(); return }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const idx = Math.min(histIdx + 1, cmdHistory.length - 1)
      setHistIdx(idx); setInput(cmdHistory[idx] ?? '')
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const idx = Math.max(histIdx - 1, -1)
      setHistIdx(idx); setInput(idx < 0 ? '' : cmdHistory[idx] ?? '')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#0d0d0d] border border-white/10 rounded-xl overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-white/[0.015]">
          <button onClick={onClose} className="w-3 h-3 rounded-full bg-[#ff5f57] hover:brightness-125 transition-all" />
          <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
          <div className="w-3 h-3 rounded-full bg-[#28c840]" />
          <span className="ml-auto font-mono text-xs text-white/25">dhruv@portfolio ~ zsh</span>
        </div>
        <div
          className="p-5 h-72 overflow-y-auto font-mono text-sm leading-relaxed cursor-text"
          onClick={() => inputRef.current?.focus()}
        >
          {history.map((entry, i) => (
            <div
              key={i}
              className={`mb-1 whitespace-pre-wrap ${
                entry.type === 'system' ? 'text-accent' :
                entry.type === 'dim'    ? 'text-white/25' :
                entry.type === 'input'  ? 'text-white/70' :
                entry.type === 'err'    ? 'text-red-400/70' :
                'text-white/45'
              }`}
            >
              {entry.text}
            </div>
          ))}
          <div className="flex items-center gap-2 mt-2">
            <span className="text-accent">{'>'}</span>
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              className="flex-1 bg-transparent outline-none text-white/70 caret-accent"
              style={{ fontSize: '16px' }}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  )
}

// ─── Navbar ───────────────────────────────────────────────────────────────

function Navbar({ onTerminal }) {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 32)
    window.addEventListener('scroll', h)
    return () => window.removeEventListener('scroll', h)
  }, [])

  useEffect(() => {
    const ids = ['work', 'projects', 'playground', 'skills', 'contact']
    const observers = ids.map(id => {
      const el = document.getElementById(id)
      if (!el) return null
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActive(id) },
        { rootMargin: '-20% 0px -70% 0px' }
      )
      obs.observe(el)
      return obs
    })
    return () => observers.forEach(o => o?.disconnect())
  }, [])

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  const NAV_LINKS = ['work', 'projects', 'playground', 'skills', 'contact']

  return (
    <>
      <nav className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${scrolled || menuOpen ? 'bg-[#0c0c0c]/95 backdrop-blur-md border-b border-white/[0.05]' : ''}`}>
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">

          {/* Name */}
          <a href="#" className="font-sans font-bold text-white text-base tracking-tight hover:text-accent transition-colors duration-200">
            Dhruv's Portfolio
          </a>

          {/* Desktop links */}
          <div className="hidden sm:flex items-center gap-6">
            {NAV_LINKS.map(l => (
              <a key={l} href={`#${l}`}
                className={`relative font-mono text-xs pb-0.5 transition-colors duration-200 ${active === l ? 'text-accent' : 'text-white/30 hover:text-white/70'}`}>
                {l}
                <span className={`absolute bottom-0 left-0 h-px bg-accent rounded-full transition-all duration-300 ${active === l ? 'w-full' : 'w-0'}`} />
              </a>
            ))}
            <a href="/resume.pdf" target="_blank" rel="noreferrer"
              className="font-mono text-xs text-white/30 hover:text-white/70 transition-colors">
              resume ↗
            </a>
            <button onClick={onTerminal} title="Open terminal (press ` to toggle)"
              className="font-mono text-xs text-accent border border-accent/30 hover:bg-accent hover:text-black transition-colors rounded px-2.5 py-1.5">
              ~/
            </button>
          </div>

          {/* Mobile: terminal + hamburger */}
          <div className="flex sm:hidden items-center gap-3">
            <button onClick={onTerminal}
              className="font-mono text-xs text-accent border border-accent/30 rounded px-2.5 py-1.5">
              ~/
            </button>
            <button onClick={() => setMenuOpen(p => !p)}
              className="font-mono text-sm text-white/50 hover:text-white transition-colors w-8 h-8 flex items-center justify-center">
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>

        </div>
      </nav>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-30 bg-[#0c0c0c] flex flex-col px-6 pt-24 pb-10 sm:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map(l => (
              <a key={l} href={`#${l}`}
                onClick={() => setMenuOpen(false)}
                className={`font-mono text-2xl py-3 border-b border-white/[0.05] transition-colors ${active === l ? 'text-accent' : 'text-white/40 hover:text-white'}`}>
                {l}
              </a>
            ))}
            <a href="/resume.pdf" target="_blank" rel="noreferrer"
              onClick={() => setMenuOpen(false)}
              className="font-mono text-2xl py-3 text-white/40 hover:text-white transition-colors">
              resume ↗
            </a>
          </div>
        </div>
      )}
    </>
  )
}

// ─── Hero ─────────────────────────────────────────────────────────────────

function Hero({ onTerminal }) {
  const [tick, setTick] = useState(true)
  useEffect(() => {
    const t = setInterval(() => setTick(p => !p), 530)
    return () => clearInterval(t)
  }, [])

  return (
    <section className="relative min-h-screen flex flex-col justify-between px-6 max-w-5xl mx-auto pt-28 pb-16">
      <ParticleField />
      <div className="relative z-10 flex-1 flex flex-col justify-center gap-10">
        <div className="flex items-center gap-2.5">
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          <span className="font-mono text-xs text-white/30 tracking-widest uppercase">Available for full-time roles</span>
        </div>

        <h1 className="font-sans font-bold leading-[1.12] tracking-tight text-[clamp(1.75rem,4vw,3.75rem)]">
          <ScrambleText text="Engineer" delay={50} /><br />
          <ScrambleText text="interested in" delay={160} className="text-white/25" /><br />
          <ScrambleText text="backend and" delay={270} /><br />
          <span className="text-accent inline-flex flex-wrap items-baseline gap-x-[0.25em]">
            <ScrambleText text="distributed systems" delay={400} />
            <span className="animate-blink">{tick ? '_' : '\u00A0'}</span>
          </span>
        </h1>

        <div className="flex flex-col sm:flex-row sm:items-end gap-6 sm:gap-12">
          <div>
            <div className="font-sans font-bold text-2xl text-white">Dhruv Bhaskar Soni</div>
            <div className="font-mono text-sm text-white/35 mt-1">MS CS · NC State · 4.0 GPA</div>
          </div>
          <div className="flex gap-5 font-mono text-xs text-white/25">
            <a href="https://github.com/dhruvsoni1802" target="_blank" rel="noreferrer" className="hover:text-accent transition-colors">github ↗</a>
            <a href="https://linkedin.com/in/dhruv1812" target="_blank" rel="noreferrer" className="hover:text-accent transition-colors">linkedin ↗</a>
            <a href="mailto:dhruvsoni1802@gmail.com" className="hover:text-accent transition-colors">email ↗</a>
          </div>
          <button
            onClick={onTerminal}
            className="sm:ml-auto font-mono text-xs text-white/20 hover:text-accent/60 transition-colors text-left"
          >
            press ` or click ~/ to open terminal
          </button>
        </div>
      </div>

      <div className="relative z-10 mt-16 border-t border-white/[0.06] pt-8 grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          ['13.6M', 'pkts/sec · eBPF'],
          ['5,000+', 'req/sec · KV store'],
          ['sub-100ms', 'latency · Fireproof'],
          ['60%', 'fewer manual approvals'],
        ].map(([n, l]) => (
          <div key={l}>
            <div className="font-sans font-bold text-lg text-white">{n}</div>
            <div className="font-mono text-xs text-white/25 mt-0.5">{l}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

// ─── Work ─────────────────────────────────────────────────────────────────

function Work() {
  return (
    <section id="work" className="py-24 px-6 max-w-5xl mx-auto">
      <FadeIn>
        <div className="flex items-baseline gap-5 mb-14">
          <span className="font-mono text-[10px] text-white/15">01</span>
          <h2 className="font-sans font-bold text-3xl text-white">Work</h2>
        </div>
      </FadeIn>
      <div className="space-y-10">
        {WORK.map((job, i) => {
          const isCurrent = i === 0
          return (
            <FadeIn key={job.company} delay={i * 80}>
              <div className={`relative pl-7 border-l-2 ${isCurrent ? 'border-accent' : 'border-accent/30'}`}>
                {/* Timeline dot */}
                <div className={`absolute -left-[5px] top-2 w-2 h-2 rounded-full ring-2 ring-[#0c0c0c] ${isCurrent ? 'bg-accent' : 'bg-accent/40'}`} />

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-5">
                  <div>
                    <div className="font-sans font-bold text-white text-xl leading-tight">{job.company}</div>
                    <div className="font-mono text-sm text-white/35 mt-1">{job.role} · {job.location}</div>
                  </div>
                  <span className="font-mono text-xs text-white/25 flex-shrink-0">{job.period}</span>
                </div>

                {/* Bullets */}
                <ul className="space-y-2.5 mb-5">
                  {job.bullets.map((b, j) => (
                    <li key={j} className="flex gap-3 font-mono text-sm text-white/40 leading-relaxed">
                      <span className="text-accent/50 flex-shrink-0 mt-0.5">—</span>
                      {b}
                    </li>
                  ))}
                </ul>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5">
                  {job.tags.map(t => (
                    <span key={t} className="font-mono text-xs px-2.5 py-1 rounded bg-accent/10 text-accent/60">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </FadeIn>
          )
        })}
      </div>
    </section>
  )
}

// ─── Projects ─────────────────────────────────────────────────────────────

function ProjectCard({ p }) {
  const inner = (
    <div className="group flex flex-col h-full min-h-[210px] relative border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] hover:bg-white/[0.04] hover:border-white/[0.13] transition-colors duration-300 overflow-hidden">
      {/* Dim number watermark */}
      <span className="absolute top-3 right-4 font-mono text-5xl font-bold text-white/[0.04] leading-none select-none pointer-events-none">
        {p.num}
      </span>
      {/* Arrow — only when there's a link */}
      {p.url && (
        <span className="absolute top-5 right-5 font-mono text-sm text-white/20 group-hover:text-accent group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all duration-200">
          ↗
        </span>
      )}
      {/* Title + desc */}
      <div className="flex-1 pr-6">
        <h3 className="font-sans font-semibold text-white text-[0.95rem] mb-2.5 group-hover:text-accent transition-colors duration-200 leading-snug">
          {p.title}
        </h3>
        <p className="font-mono text-xs text-white/35 leading-relaxed">{p.desc}</p>
      </div>
      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mt-5 pt-4 border-t border-white/[0.05]">
        {p.tags.map(t => (
          <span key={t} className="font-mono text-[10px] text-white/25 px-2 py-0.5 bg-white/[0.04] rounded">{t}</span>
        ))}
      </div>
      {/* Bottom glow */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>
  )

  return (
    <TiltCard className="h-full">
      {p.url
        ? <a href={p.url} target="_blank" rel="noreferrer" className="block h-full">{inner}</a>
        : <div className="h-full">{inner}</div>
      }
    </TiltCard>
  )
}

function Projects() {
  return (
    <section id="projects" className="py-24 px-6 max-w-5xl mx-auto">
      <FadeIn>
        <div className="flex items-baseline gap-5 mb-12">
          <span className="font-mono text-[10px] text-white/15">02</span>
          <h2 className="font-sans font-bold text-3xl text-white">Projects</h2>
        </div>
      </FadeIn>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {PROJECTS.map((p, i) => (
          <FadeIn key={p.title} delay={i * 45} className="h-full">
            <ProjectCard p={p} />
          </FadeIn>
        ))}
      </div>
    </section>
  )
}

// ─── Playground (Distributed Systems Game) ────────────────────────────────

const G_NODES = 5
const G_QUORUM = 3

function Playground() {
  const [nodes, setNodes] = useState(() => Array(G_NODES).fill('alive'))
  const [leader, setLeader] = useState(0)
  const [phase, setPhase] = useState('idle')
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)
  const [msg, setMsg] = useState('')

  const nodesRef = useRef(Array(G_NODES).fill('alive'))
  const leaderRef = useRef(0)
  const phaseRef = useRef('idle')
  const scoreRef = useRef(0)
  const failTimer = useRef(null)
  const scoreTimer = useRef(null)

  const aliveCount = nodes.filter(s => s === 'alive').length

  // Pentagon layout in SVG space (viewBox 290 270)
  const cx = 145, cy = 135, r = 90
  const nodePos = Array.from({ length: G_NODES }, (_, i) => {
    const angle = (i * 2 * Math.PI / G_NODES) - Math.PI / 2
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) }
  })

  function setNodesSync(next) { nodesRef.current = next; setNodes(next) }

  function endGame() {
    phaseRef.current = 'over'; setPhase('over')
    clearTimeout(failTimer.current); clearInterval(scoreTimer.current)
    setMsg('Quorum lost — cluster is down')
    setBest(prev => Math.max(prev, scoreRef.current))
  }

  function scheduleFailure() {
    const delay = Math.max(800, 3500 - scoreRef.current * 22) + Math.random() * 900
    failTimer.current = setTimeout(() => {
      if (phaseRef.current !== 'playing') return
      const cur = nodesRef.current
      const alive = cur.map((s, i) => s === 'alive' ? i : -1).filter(i => i !== -1)
      if (alive.length === 0) return
      const victim = alive[Math.floor(Math.random() * alive.length)]
      const next = [...cur]; next[victim] = 'dead'
      setNodesSync(next)
      if (next.filter(s => s === 'alive').length < G_QUORUM) { endGame(); return }
      if (leaderRef.current === victim) {
        const nl = next.findIndex(s => s === 'alive')
        leaderRef.current = nl; setLeader(nl)
        setMsg(`Node ${victim} crashed · Node ${nl} elected leader`)
      } else {
        setMsg(`Node ${victim} crashed! Click to reboot`)
      }
      scheduleFailure()
    }, delay)
  }

  function startGame() {
    clearTimeout(failTimer.current); clearInterval(scoreTimer.current)
    const fresh = Array(G_NODES).fill('alive')
    nodesRef.current = fresh; setNodes(fresh)
    leaderRef.current = 0; setLeader(0)
    scoreRef.current = 0; setScore(0)
    phaseRef.current = 'playing'; setPhase('playing')
    setMsg('Cluster is healthy. Failures incoming...')
    scoreTimer.current = setInterval(() => { scoreRef.current++; setScore(s => s + 1) }, 1000)
    scheduleFailure()
  }

  function clickNode(i) {
    if (phaseRef.current !== 'playing' || nodesRef.current[i] !== 'dead') return
    const next = [...nodesRef.current]; next[i] = 'rebooting'
    setNodesSync(next); setMsg(`Node ${i} rebooting...`)
    setTimeout(() => {
      if (phaseRef.current !== 'playing') return
      const n2 = [...nodesRef.current]; n2[i] = 'alive'
      setNodesSync(n2); setMsg(`Node ${i} back online`)
    }, 2000)
  }

  useEffect(() => () => { clearTimeout(failTimer.current); clearInterval(scoreTimer.current) }, [])

  const nc = (state, isLeader) =>
    state === 'dead' ? '#ef4444' : state === 'rebooting' ? '#f59e0b' : isLeader ? '#b8ff57' : 'rgba(184,255,87,0.55)'

  return (
    <section id="playground" className="py-24 px-6 max-w-5xl mx-auto">
      <FadeIn>
        <div className="flex items-baseline gap-5 mb-3">
          <span className="font-mono text-[10px] text-white/15">03</span>
          <h2 className="font-sans font-bold text-3xl text-white">Playground</h2>
        </div>
        <p className="font-mono text-xs text-white/25 mb-12 ml-9">Keep the cluster alive — a distributed systems game</p>
      </FadeIn>

      <div className="border border-white/[0.07] rounded-xl p-6 sm:p-8 bg-white/[0.015]">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="font-sans font-semibold text-white">Keep the Cluster Alive</div>
            <div className="font-mono text-xs text-white/25 mt-0.5">quorum = {G_QUORUM}/{G_NODES} · click crashed nodes to reboot</div>
          </div>
          <div className="flex gap-6">
            <div className="text-right">
              <div className="font-mono text-[10px] text-white/20 uppercase tracking-widest">time</div>
              <div className="font-sans font-bold text-xl text-white">{score}s</div>
            </div>
            <div className="text-right">
              <div className="font-mono text-[10px] text-white/20 uppercase tracking-widest">best</div>
              <div className="font-sans font-bold text-xl text-accent">{best}s</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* SVG cluster */}
          <div className="flex-shrink-0 mx-auto lg:mx-0 w-full lg:w-auto max-w-[260px]">
            <svg viewBox="0 0 290 270" width="100%" className="overflow-visible">
              {/* Connection lines */}
              {nodePos.map((a, i) =>
                nodePos.map((b, j) => j <= i ? null : (
                  <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                    stroke={nodes[i] !== 'dead' && nodes[j] !== 'dead' ? 'rgba(184,255,87,0.1)' : 'rgba(255,255,255,0.03)'}
                    strokeWidth="1" />
                ))
              )}

              {/* Nodes */}
              {nodes.map((state, i) => {
                const { x, y } = nodePos[i]
                const isLeader = i === leader && state === 'alive'
                const color = nc(state, isLeader)
                const clickable = state === 'dead' && phase === 'playing'
                return (
                  <g key={i} onClick={() => clickNode(i)} style={{ cursor: clickable ? 'pointer' : 'default' }}>
                    {isLeader && (
                      <circle cx={x} cy={y} r={22} fill="none" stroke="#b8ff57"
                        strokeWidth="1" strokeDasharray="4 3" opacity="0.45" />
                    )}
                    <circle cx={x} cy={y} r={15}
                      fill={color} fillOpacity={state === 'dead' ? 0.1 : 0.18}
                      stroke={color} strokeWidth={1.5} opacity={state === 'dead' ? 0.45 : 1} />
                    <text x={x} y={y + 0.5} textAnchor="middle" dominantBaseline="middle"
                      fill={color} fontSize="9" fontFamily="JetBrains Mono, monospace"
                      opacity={state === 'dead' ? 0.4 : 0.85}>
                      {state === 'dead' ? '×' : state === 'rebooting' ? '~' : `N${i}`}
                    </text>
                    {isLeader && (
                      <text x={x} y={y + 33} textAnchor="middle"
                        fill="#b8ff57" fontSize="7" fontFamily="JetBrains Mono, monospace" opacity="0.5">
                        leader
                      </text>
                    )}
                    {state === 'rebooting' && (
                      <text x={x} y={y + 33} textAnchor="middle"
                        fill="#f59e0b" fontSize="7" fontFamily="JetBrains Mono, monospace" opacity="0.55">
                        boot...
                      </text>
                    )}
                    {clickable && (
                      <text x={x} y={y + 33} textAnchor="middle"
                        fill="#ef4444" fontSize="7" fontFamily="JetBrains Mono, monospace" opacity="0.55">
                        click
                      </text>
                    )}
                  </g>
                )
              })}
            </svg>
          </div>

          {/* Info panel */}
          <div className="flex-1 min-w-0 w-full">
            {/* Quorum bar */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-xs text-white/25">quorum</span>
                <span className={`font-mono text-xs font-bold ${aliveCount >= G_QUORUM ? 'text-accent' : 'text-red-400'}`}>
                  {aliveCount >= G_QUORUM ? 'healthy' : 'at risk'} · {aliveCount}/{G_NODES}
                </span>
              </div>
              <div className="flex gap-1">
                {Array.from({ length: G_NODES }, (_, i) => (
                  <div key={i} className={`h-1.5 flex-1 rounded-sm transition-colors duration-500 ${
                    nodes[i] === 'rebooting' ? 'bg-amber-400/50' :
                    nodes[i] === 'alive' ? (aliveCount >= G_QUORUM ? 'bg-accent/60' : 'bg-accent/30') :
                    'bg-white/[0.06]'
                  }`} />
                ))}
              </div>
            </div>

            {/* Event log */}
            {msg && (
              <div className="font-mono text-xs text-white/40 border-l-2 border-accent/20 pl-3 py-1 mb-5 leading-relaxed">
                {msg}
              </div>
            )}

            {/* Glossary */}
            <div className="space-y-3 mb-6">
              {[
                { t: 'quorum', d: `Majority (${G_QUORUM}/${G_NODES}) must be alive for writes to succeed` },
                { t: 'leader election', d: 'Remaining nodes vote for a new leader when one crashes' },
                { t: 'fault tolerance', d: 'System stays live with up to 2 simultaneous node failures' },
              ].map(({ t, d }) => (
                <div key={t} className="flex gap-3">
                  <span className="font-mono text-[10px] text-accent/40 uppercase tracking-wider w-24 flex-shrink-0 pt-0.5">{t}</span>
                  <span className="font-mono text-xs text-white/25 leading-relaxed">{d}</span>
                </div>
              ))}
            </div>

            {/* CTA */}
            {phase === 'idle' && (
              <button onClick={startGame}
                className="font-mono text-sm text-black bg-accent px-5 py-2.5 rounded hover:brightness-110 transition-all font-bold tracking-tight">
                start_cluster()
              </button>
            )}
            {phase === 'over' && (
              <div className="space-y-3">
                <div className="font-mono text-xs text-red-400/60">cluster offline after {score}s</div>
                <button onClick={startGame}
                  className="font-mono text-sm text-black bg-accent px-5 py-2.5 rounded hover:brightness-110 transition-all font-bold tracking-tight">
                  restart_cluster()
                </button>
              </div>
            )}
            {phase === 'playing' && (
              <div className="font-mono text-[10px] text-white/15 uppercase tracking-wider">survive as long as possible</div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Skills ───────────────────────────────────────────────────────────────

function Skills() {
  return (
    <section id="skills" className="py-24 px-6 max-w-5xl mx-auto">
      <FadeIn>
        <div className="flex items-baseline gap-5 mb-12">
          <span className="font-mono text-[10px] text-white/15">04</span>
          <h2 className="font-sans font-bold text-3xl text-white">Skills</h2>
        </div>
      </FadeIn>

      <div className="divide-y divide-white/[0.05]">
        {Object.entries(SKILLS).map(([cat, items], i) => (
          <FadeIn key={cat} delay={i * 55}>
            <div className="py-5 flex flex-col sm:flex-row sm:items-baseline gap-3 sm:gap-14">
              <span className="font-sans text-sm font-bold text-white/20 uppercase tracking-widest w-36 flex-shrink-0">{cat}</span>
              <div className="flex flex-wrap gap-x-6 gap-y-1.5">
                {items.map(s => (
                  <span key={s} className="font-mono text-sm text-white/50 hover:text-accent transition-colors duration-150 cursor-default">{s}</span>
                ))}
              </div>
            </div>
          </FadeIn>
        ))}
      </div>

      {/* Education */}
      <FadeIn delay={280}>
        <div className="mt-20">
          <div className="flex items-baseline gap-5 mb-10">
            <span className="font-mono text-[10px] text-white/15">04b</span>
            <h2 className="font-sans font-bold text-2xl text-white">Education</h2>
          </div>
          <div className="divide-y divide-white/[0.05]">
            {[
              { school: 'NC State University', degree: 'MS Computer Science', gpa: '4.0', scale: '/ 4.0', period: '2024 – 2026', location: 'Raleigh, NC', badge: null },
              { school: 'CHARUSAT', degree: 'B.Tech Information Technology', gpa: '9.86', scale: '/ 10', period: '2020 – 2024', location: 'India', badge: 'Gold Medalist' },
            ].map(e => (
              <div key={e.school} className="py-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div>
                  <div className="font-sans font-bold text-white text-xl">{e.school}</div>
                  <div className="font-mono text-sm text-white/35 mt-1">{e.degree}</div>
                  <div className="font-mono text-xs text-white/25 mt-2.5">
                    {e.period} · {e.location}
                    {e.badge && <span className="ml-4 text-accent/60">{e.badge}</span>}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <span className="font-sans font-bold text-[2.75rem] text-accent leading-none">{e.gpa}</span>
                  <span className="font-mono text-sm text-white/25 ml-1.5">{e.scale}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </FadeIn>
    </section>
  )
}

// ─── Contact ──────────────────────────────────────────────────────────────

function Contact() {
  return (
    <section id="contact" className="py-32 px-6 max-w-5xl mx-auto">
      <FadeIn>
        <div className="flex items-baseline gap-5 mb-8">
          <span className="font-mono text-[10px] text-white/15">05</span>
          <h2 className="font-sans font-bold text-3xl text-white">Contact</h2>
        </div>
        <p className="font-sans font-bold text-white leading-[1.1] tracking-tight mb-12 text-[clamp(1.6rem,3vw,3rem)]">
          Open to full-time<br />
          <span className="text-white/25">in systems,</span><br />
          infra, backend.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="mailto:dhruvsoni1802@gmail.com"
            className="group font-mono text-sm border border-white/15 text-white/55 px-5 py-3 rounded hover:border-accent/40 hover:text-accent transition-colors flex items-center gap-2"
          >
            dhruvsoni1802@gmail.com
            <span className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform inline-block">↗</span>
          </a>
          <a href="tel:9843799129"
            className="font-mono text-sm border border-white/10 text-white/35 px-5 py-3 rounded hover:border-white/20 hover:text-white/60 transition-colors">
            984-379-9129
          </a>
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noreferrer"
            className="font-mono text-sm border border-accent/30 text-accent px-5 py-3 rounded hover:bg-accent hover:text-black transition-colors"
          >
            Resume ↗
          </a>
        </div>
      </FadeIn>
    </section>
  )
}

// ─── Footer ───────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="border-t border-white/[0.04] py-8 px-6 max-w-5xl mx-auto flex items-center justify-between">
      <span className="font-mono text-xs text-white/20">Dhruv Bhaskar Soni · 2026</span>
      <span className="font-mono text-xs text-white/15">Built with React · Tailwind</span>
    </footer>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────

export default function App() {
  const [termOpen, setTermOpen] = useState(false)

  useEffect(() => {
    const handler = (e) => {
      if (e.key === '`' && !e.target.matches('input, textarea')) {
        setTermOpen(p => !p)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <div className="bg-[#0c0c0c] text-white min-h-screen selection:bg-accent selection:text-black">
      <Navbar onTerminal={() => setTermOpen(true)} />
      <Hero onTerminal={() => setTermOpen(true)} />
      <Work />
      <Projects />
      <Playground />
      <Skills />
      <Contact />
      <Footer />
      {termOpen && <Terminal onClose={() => setTermOpen(false)} />}
    </div>
  )
}
