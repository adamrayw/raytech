'use client'

import { useState, useEffect } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'

const signalFeatures = [
  'Technical Analysis',
  'Broker Activity',
  'Foreign Flow',
  'Screener',
  'Watchlists',
  'Alerts',
  'Signal AI',
]

const monitorFeatures = [
  'HTTP Monitoring',
  'Incident Tracking',
  'Response Metrics',
  'Real-time Alerts',
]

const monitorEndpoints = [
  { host: 'raytech.cloud', latency: '48 ms', uptime: '99.99%', status: 'OPERATIONAL' },
  { host: 'stock.raytech.cloud', latency: '112 ms', uptime: '99.98%', status: 'OPERATIONAL' },
  { host: 'api.stock.raytech.cloud', latency: '65 ms', uptime: '100.0%', status: 'OPERATIONAL' },
  { host: 'monitor.raytech.cloud', latency: '34 ms', uptime: '100.0%', status: 'OPERATIONAL' },
]

const clarityPrinciples = [
  {
    num: '01',
    title: 'Fast to understand.',
    desc: 'Structured for immediate scanning. Essential data surface first without cognitive friction.',
  },
  {
    num: '02',
    title: 'Focused on the job.',
    desc: 'Built to solve specific operational tasks without unnecessary features or distractions.',
  },
  {
    num: '03',
    title: 'Minimal by default.',
    desc: 'High signal, low noise. Clean typography and restraint over decorative complexity.',
  },
  {
    num: '04',
    title: 'Useful from day one.',
    desc: 'Zero complex configuration needed to gain reliable, actionable outcomes immediately.',
  },
]

const labs = [
  { num: '01', title: 'Automation', note: 'Background task orchestrators and event handlers' },
  { num: '02', title: 'Developer Tools', note: 'Diagnostic utilities and internal telemetry' },
  { num: '03', title: 'AI Utilities', note: 'Context-specific reasoning and summary agents' },
]

function BrandMark() {
  return (
    <span className="grid size-8 place-items-center border border-cyan-300/50 text-sm font-semibold text-cyan-300 select-none">
      R
    </span>
  )
}

function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
      <span className="size-1.5 rounded-full bg-cyan-300 animate-pulse" />
      LIVE
    </span>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-300">{children}</p>
}

function ExternalArrowLink({
  href,
  children,
  ariaLabel,
}: {
  href: string
  children: React.ReactNode
  ariaLabel?: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className="group inline-flex items-center gap-2 border-b border-white/25 pb-1 text-sm font-medium text-white/90 transition-colors hover:border-cyan-300/70 hover:text-white"
    >
      {children}
      <ArrowUpRight className="size-4 text-cyan-300 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
    </a>
  )
}

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
          }
        })
      },
      { threshold: 0.12 }
    )
    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return (
    <main id="top" className="min-h-screen overflow-hidden bg-[#080a0d] text-[#f4f7fb] selection:bg-cyan-300 selection:text-[#080a0d]">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#080a0d]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
          <a href="#top" className="flex items-center gap-3 transition-opacity hover:opacity-90" aria-label="Raytech home">
            <BrandMark />
            <span className="text-sm font-semibold tracking-[0.24em]">RAYTECH</span>
          </a>

          {/* Desktop Links */}
          <div className="hidden items-center gap-9 text-sm text-white/65 md:flex">
            <a className="transition-colors hover:text-white" href="#products">
              Products
            </a>
            <a className="transition-colors hover:text-white" href="#labs">
              Labs
            </a>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#products"
              className="hidden border border-white/20 px-4 py-2.5 text-sm font-medium transition-colors hover:border-cyan-300/60 hover:text-cyan-200 sm:block"
            >
              Explore Products
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="grid size-10 place-items-center border border-white/15 text-white/80 transition-colors hover:border-white/30 md:hidden"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#080a0d] px-6 py-5 md:hidden">
            <div className="flex flex-col gap-4 text-base">
              <a
                href="#products"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-white/80 hover:text-cyan-300"
              >
                Products
              </a>
              <a
                href="#labs"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-white/80 hover:text-cyan-300"
              >
                Labs
              </a>
              <div className="pt-2">
                <a
                  href="#products"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full border border-white/20 py-2.5 text-center text-sm font-medium text-white hover:border-cyan-300/60 hover:text-cyan-200"
                >
                  Explore Products
                </a>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-6 pb-20 pt-24 lg:px-10 lg:pb-28 lg:pt-36">
        <div className="pointer-events-none absolute -right-44 -top-56 size-[38rem] rounded-full bg-cyan-400/[0.06] blur-[120px]" />
        <div className="relative grid gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="reveal is-visible" data-reveal>
            <SectionLabel>Software Product Studio</SectionLabel>
            <h1 className="mt-8 max-w-4xl text-5xl font-medium leading-[1.04] tracking-[-0.055em] sm:text-7xl lg:text-[6.5rem]">
              Technology that<br />
              <span className="text-white/45">works for you.</span>
            </h1>
            <div className="mt-10 flex max-w-2xl flex-col justify-between gap-8 border-t border-white/10 pt-6 sm:flex-row sm:items-end">
              <p className="max-w-md text-lg leading-8 text-white/60">
                Practical software for monitoring, analysis, and everyday decision-making.
              </p>
              <div className="flex flex-wrap items-center gap-6">
                <a
                  href="#products"
                  className="group inline-flex items-center gap-2 border-b border-white/25 pb-1 text-sm font-medium text-white/90 transition-colors hover:border-cyan-300/70 hover:text-white"
                >
                  Explore Products
                  <ArrowUpRight className="size-4 text-cyan-300 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </a>
                <a
                  href="#labs"
                  className="pb-1 text-sm text-white/55 transition-colors hover:text-white"
                >
                  Explore Labs
                </a>
              </div>
            </div>
          </div>

          {/* Ecosystem Status Card */}
          <div
            className="reveal border border-white/[0.16] bg-white/[0.02] p-6 font-mono text-xs text-white/45 lg:mt-8"
            data-reveal
            style={{ transitionDelay: '120ms' }}
          >
            <div className="mb-6 flex items-center justify-between border-b border-white/[0.14] pb-4">
              <span className="tracking-wider">RAYTECH / ECOSYSTEM</span>
              <span className="text-cyan-300">●</span>
            </div>
            {[
              { num: '01', name: 'Raytech Signal', status: 'LIVE', href: 'https://stock.raytech.cloud' },
              { num: '02', name: 'Raytech Monitor', status: 'LIVE', href: 'https://monitor.raytech.cloud' },
              { num: '03', name: 'Raytech Labs', status: 'EXPERIMENTS', href: '#labs' },
            ].map((item) => (
              <a
                key={item.num}
                href={item.href}
                className="group flex items-center gap-4 border-b border-white/[0.08] py-4 transition-colors hover:bg-white/[0.02] last:border-0"
              >
                <span className="text-white/30">{item.num}</span>
                <span className="flex-1 text-white/75 group-hover:text-white">{item.name}</span>
                <span className={item.status === 'LIVE' ? 'text-cyan-300' : 'text-white/40'}>
                  {item.status}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Metrics Row */}
        <div className="mt-16 grid grid-cols-1 border-y border-white/10 sm:grid-cols-3">
          <div className="py-5 text-sm text-white/45 sm:py-7">
            <span className="mr-2 text-lg tracking-tight text-white">02</span> Live products
          </div>
          <div className="border-t border-white/10 py-5 text-sm text-white/45 sm:border-l sm:border-t-0 sm:py-7 sm:pl-8">
            <span className="mr-2 text-lg tracking-tight text-white">01</span> Connected ecosystem
          </div>
          <div className="border-t border-white/10 py-5 text-sm text-white/45 sm:border-l sm:border-t-0 sm:py-7 sm:pl-8">
            <span className="mr-2 text-lg tracking-tight text-white">100%</span> Built independently
          </div>
        </div>
      </section>

      {/* PRODUCTS SECTION */}
      <section id="products" className="border-t border-white/[0.07] bg-[#0d1117]">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          {/* Section Header */}
          <div className="reveal mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end" data-reveal>
            <div>
              <SectionLabel>Products</SectionLabel>
              <h2 className="mt-5 max-w-xl text-4xl font-medium tracking-[-0.04em] sm:text-6xl">
                Products
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-white/55">
              Focused tools built to solve real operational problems.
            </p>
          </div>

          <div className="space-y-16 lg:space-y-24">
            {/* PRODUCT 1: RAYTECH SIGNAL (Text Left, Preview Right) */}
            <div
              className="reveal grid border border-white/[0.14] bg-[#11161d] lg:grid-cols-[0.95fr_1.05fr]"
              data-reveal
            >
              {/* Product Info (Left) */}
              <div className="flex flex-col justify-between border-b border-white/10 p-7 sm:p-10 lg:border-b-0 lg:border-r">
                <div>
                  <div className="flex items-center justify-between">
                    <LiveBadge />
                    <span className="font-mono text-xs text-white/35">01 / SIGNAL</span>
                  </div>
                  <h3 className="mt-6 text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                    Raytech Signal
                  </h3>
                  <p className="mt-2 text-base text-cyan-300/90 font-normal">
                    Market intelligence, simplified.
                  </p>
                  <p className="mt-6 text-sm leading-7 text-white/60">
                    Technical analysis, broker activity, foreign flow, screening, watchlists, alerts, and AI-assisted market analysis.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-2 border-t border-white/10 pt-6">
                    {signalFeatures.map((feature) => (
                      <span
                        key={feature}
                        className="rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-white/55"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                  <ExternalArrowLink
                    href="https://stock.raytech.cloud"
                    ariaLabel="Open Raytech Signal"
                  >
                    Open Raytech Signal →
                  </ExternalArrowLink>
                  <span className="font-mono text-xs text-white/35">stock.raytech.cloud</span>
                </div>
              </div>

              {/* Product Preview (Right) */}
              <div className="p-5 sm:p-8">
                <div className="border border-white/[0.12] bg-[#080a0d] p-5 sm:p-7">
                  <div className="flex items-start justify-between border-b border-white/10 pb-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-white/40">
                        RAYTECH SIGNAL / MARKET INTELLIGENCE
                      </p>
                      <div className="mt-3 flex items-baseline gap-3">
                        <span className="text-3xl font-medium tracking-tight">BBCA</span>
                        <span className="font-mono text-xs text-cyan-300 font-semibold">+1.07%</span>
                        <span className="text-xs text-white/40">PT Bank Central Asia Tbk</span>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-cyan-300/80">1D / IDX</span>
                  </div>

                  <div className="mt-6 grid grid-cols-3 gap-3 border-b border-white/[0.08] pb-5 font-mono text-[10px] uppercase tracking-[0.08em] text-white/40">
                    <div>
                      <span>PRICE</span>
                      <p className="mt-1 text-sm font-medium text-white/85">9,450</p>
                    </div>
                    <div>
                      <span>TECHNICAL</span>
                      <p className="mt-1 text-sm font-medium text-cyan-300">BUY</p>
                    </div>
                    <div>
                      <span>FOREIGN FLOW</span>
                      <p className="mt-1 text-sm font-medium text-white/85">+48.2B</p>
                    </div>
                  </div>

                  {/* Chart Visual */}
                  <div className="mt-5 h-36 border-b border-white/[0.07] py-2">
                    <svg viewBox="0 0 600 130" className="h-full w-full" role="img" aria-label="BBCA market price trend chart">
                      <defs>
                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#67e8f9" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0 104 C45 90 62 105 102 88 S160 98 205 69 S260 82 308 58 S360 75 402 48 S468 61 510 28 S560 38 600 12 L600 130 L0 130 Z"
                        fill="url(#chartGradient)"
                      />
                      <path
                        d="M0 104 C45 90 62 105 102 88 S160 98 205 69 S260 82 308 58 S360 75 402 48 S468 61 510 28 S560 38 600 12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="text-cyan-300"
                      />
                    </svg>
                  </div>

                  {/* Highlights Grid */}
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="border border-white/10 bg-white/[0.02] p-3">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-white/35">BROKER SUMMARY</p>
                      <p className="mt-1.5 text-xs text-white/80">Accumulation by foreign desks (KZ, AK, ZP)</p>
                    </div>
                    <div className="border border-white/10 bg-white/[0.02] p-3">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-white/35">SIGNAL AI</p>
                      <p className="mt-1.5 text-xs text-cyan-300">Context ready · Bullish breakout structure</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* PRODUCT 2: RAYTECH MONITOR (Preview Left, Text Right - Alternating!) */}
            <div
              className="reveal grid border border-white/[0.14] bg-[#11161d] lg:grid-cols-[1.05fr_0.95fr]"
              data-reveal
            >
              {/* Product Preview (Left) */}
              <div className="order-2 border-t border-white/10 p-5 sm:p-8 lg:order-1 lg:border-r lg:border-t-0">
                <div className="border border-white/[0.12] bg-[#080a0d] p-5 sm:p-7">
                  <div className="flex items-center justify-between border-b border-white/10 pb-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-white/40">
                        RAYTECH MONITOR / OVERVIEW
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="size-2 rounded-full bg-cyan-300 animate-pulse" />
                        <span className="text-sm font-medium tracking-tight text-white/90">All Systems Operational</span>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-cyan-300/80">GLOBAL PROBES</span>
                  </div>

                  {/* Monitor Endpoints Table */}
                  <div className="mt-4 divide-y divide-white/[0.06]">
                    {monitorEndpoints.map((item) => (
                      <div key={item.host} className="flex items-center justify-between py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="size-1.5 rounded-full bg-cyan-300" />
                          <span className="font-mono text-xs text-white/80">{item.host}</span>
                        </div>
                        <div className="flex items-center gap-4 font-mono text-[11px]">
                          <span className="text-white/40">{item.latency}</span>
                          <span className="text-cyan-300/90">{item.uptime}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 30-Day Uptime Bar Strip */}
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-white/35">
                      <span>30-Day Reliability</span>
                      <span className="text-cyan-300">99.98% avg</span>
                    </div>
                    <div className="mt-2 flex items-center gap-1">
                      {Array.from({ length: 32 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-5 flex-1 rounded-[1px] bg-cyan-400/35 transition-colors hover:bg-cyan-300"
                          title="100% uptime"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Metric Stat Boxes */}
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="border border-white/10 bg-white/[0.02] p-3">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-white/35">AVG RESPONSE</p>
                      <p className="mt-1 text-lg font-medium text-white/85">142 ms</p>
                    </div>
                    <div className="border border-white/10 bg-white/[0.02] p-3">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-white/35">INCIDENTS</p>
                      <p className="mt-1 text-lg font-medium text-cyan-300">0 Active</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Product Info (Right) */}
              <div className="order-1 flex flex-col justify-between p-7 sm:p-10 lg:order-2">
                <div>
                  <div className="flex items-center justify-between">
                    <LiveBadge />
                    <span className="font-mono text-xs text-white/35">02 / MONITOR</span>
                  </div>
                  <h3 className="mt-6 text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                    Raytech Monitor
                  </h3>
                  <p className="mt-2 text-base text-cyan-300/90 font-normal">
                    Know when something breaks.
                  </p>
                  <p className="mt-6 text-sm leading-7 text-white/60">
                    Simple uptime and performance monitoring for websites, APIs, and online services.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-2 border-t border-white/10 pt-6">
                    {monitorFeatures.map((feature) => (
                      <span
                        key={feature}
                        className="rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-white/55"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                  <ExternalArrowLink
                    href="https://monitor.raytech.cloud"
                    ariaLabel="Open Raytech Monitor"
                  >
                    Open Raytech Monitor →
                  </ExternalArrowLink>
                  <span className="font-mono text-xs text-white/35">monitor.raytech.cloud</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BUILT FOR CLARITY SECTION */}
      <section className="border-t border-white/[0.07] bg-[#080a0d]">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <div className="reveal" data-reveal>
            <SectionLabel>Design Philosophy</SectionLabel>
            <h2 className="mt-5 text-3xl font-medium tracking-[-0.035em] sm:text-5xl">
              Built for clarity.
            </h2>
            <p className="mt-4 max-w-xl text-base text-white/60">
              Raytech products are designed around the same principles:
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {clarityPrinciples.map((item, idx) => (
              <div
                key={item.num}
                className="reveal border border-white/[0.12] bg-[#0d1117] p-6 transition-colors hover:border-cyan-300/30"
                data-reveal
                style={{ transitionDelay: `${idx * 60}ms` }}
              >
                <span className="font-mono text-xs text-cyan-300/70">{item.num}</span>
                <h3 className="mt-4 text-lg font-medium text-white/90">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-white/50">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RAYTECH LABS SECTION */}
      <section id="labs" className="border-t border-white/[0.07] bg-[#0d1117]">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-28">
          <div className="reveal flex flex-col justify-between gap-8 md:flex-row md:items-end" data-reveal>
            <div>
              <SectionLabel>Raytech Labs</SectionLabel>
              <h2 className="mt-5 max-w-xl text-4xl font-medium tracking-[-0.04em] sm:text-6xl">
                Raytech Labs
              </h2>
              <p className="mt-6 max-w-xl text-base leading-7 text-white/60">
                Experiments, prototypes, and ideas that may become the next Raytech product.
              </p>
            </div>
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-white/35">
              INTERNAL EXPLORATION
            </span>
          </div>

          <div className="mt-14 grid border-y border-white/10 md:grid-cols-3">
            {labs.map((lab) => (
              <div
                key={lab.num}
                className="flex flex-col justify-between border-b border-white/[0.08] py-6 md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-cyan-300/70">{lab.num}</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/35">
                      Exploring
                    </span>
                  </div>
                  <h4 className="mt-4 text-base font-medium text-white/85">{lab.title}</h4>
                  <p className="mt-2 text-xs leading-5 text-white/45">{lab.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MINIMAL FOOTER */}
      <footer className="border-t border-white/10 bg-[#080a0d]">
        <div className="mx-auto flex max-w-7xl flex-col gap-12 px-6 py-16 lg:px-10">
          <div className="flex flex-col justify-between gap-10 md:flex-row">
            <div>
              <a href="#top" className="flex items-center gap-3 transition-opacity hover:opacity-90" aria-label="Raytech home">
                <BrandMark />
                <span className="text-sm font-semibold tracking-[0.24em]">RAYTECH</span>
              </a>
              <p className="mt-4 max-w-xs text-xs leading-6 text-white/50">
                Practical software for monitoring, analysis, and everyday decision-making.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-12 gap-y-6 text-sm text-white/60 sm:grid-cols-3">
              <div>
                <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/30">
                  Products
                </p>
                <div className="space-y-2">
                  <a
                    className="block text-xs text-white/70 transition-colors hover:text-cyan-300"
                    href="https://stock.raytech.cloud"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Raytech Signal
                  </a>
                  <a
                    className="block text-xs text-white/70 transition-colors hover:text-cyan-300"
                    href="https://monitor.raytech.cloud"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Raytech Monitor
                  </a>
                </div>
              </div>

              <div>
                <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/30">
                  Raytech
                </p>
                <div className="space-y-2">
                  <a className="block text-xs text-white/70 transition-colors hover:text-cyan-300" href="#labs">
                    Labs
                  </a>
                </div>
              </div>

              <div>
                <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/30">
                  Status
                </p>
                <div className="flex items-center gap-2 font-mono text-xs text-white/70">
                  <span className="size-1.5 rounded-full bg-cyan-300" />
                  <span>All systems operational</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between">
            <span>© 2026 Raytech</span>
            <span>Independent software product studio.</span>
          </div>
        </div>
      </footer>
    </main>
  )
}
