'use client'

import { useState, useEffect } from 'react'
import { 
  ArrowUpRight, 
  Menu, 
  X, 
  Check, 
  ShieldCheck, 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  ExternalLink, 
  Activity, 
  Globe2, 
  Zap, 
  Lock 
} from 'lucide-react'
import { businessInfo } from '@/lib/business-info'
import { translations, type Locale } from '@/lib/translations'

const monitorEndpoints = [
  { host: 'raytech.cloud', latency: '48 ms', uptime: '99.99%', status: 'OPERATIONAL' },
  { host: 'stock.raytech.cloud', latency: '112 ms', uptime: '99.98%', status: 'OPERATIONAL' },
  { host: 'api.stock.raytech.cloud', latency: '65 ms', uptime: '100.0%', status: 'OPERATIONAL' },
  { host: 'monitor.raytech.cloud', latency: '34 ms', uptime: '100.0%', status: 'OPERATIONAL' },
]

function BrandMark() {
  return (
    <span className="grid size-8 place-items-center border border-cyan-300/50 text-sm font-semibold text-cyan-300 select-none bg-cyan-300/5">
      R
    </span>
  )
}

function LiveBadge({ label = 'LIVE' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
      <span className="size-1.5 rounded-full bg-cyan-300 animate-pulse" />
      {label}
    </span>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-300">{children}</p>
}

export default function Page() {
  const [locale, setLocale] = useState<Locale>('id')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem('raytech_landing_locale') as Locale | null
    if (saved && (saved === 'id' || saved === 'en')) {
      setLocale(saved)
    }
  }, [])

  const handleLocaleChange = (newLocale: Locale) => {
    setLocale(newLocale)
    localStorage.setItem('raytech_landing_locale', newLocale)
  }

  const t = translations[locale]

  return (
    <main id="top" className="min-h-screen overflow-hidden bg-[#080a0d] text-[#f4f7fb] selection:bg-cyan-300 selection:text-[#080a0d]">
      {/* 1. TOP NAVBAR */}
      <nav className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#080a0d]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
          {/* Brand Logo */}
          <a href="#top" className="flex items-center gap-3 transition-opacity hover:opacity-90" aria-label="Raytech home">
            <BrandMark />
            <span className="text-sm font-semibold tracking-[0.24em]">RAYTECH</span>
          </a>

          {/* Center Navigation Links */}
          <div className="hidden items-center gap-8 text-sm text-white/65 md:flex">
            <a className="transition-colors hover:text-white" href="#products">
              {t.nav.products}
            </a>
            <a className="transition-colors hover:text-white" href="#pricing">
              {t.nav.pricing}
            </a>
            <a className="transition-colors hover:text-white" href="#contact">
              {t.nav.contact}
            </a>
            <a className="transition-colors hover:text-white" href="#labs">
              {t.nav.labs}
            </a>
          </div>

          {/* Right Controls: Language Switcher & Direct CTA */}
          <div className="flex items-center gap-3">
            {/* Bilingual Switcher (ID / EN) */}
            <div className="flex items-center rounded border border-white/15 bg-white/[0.04] p-0.5 text-xs font-mono">
              <button
                type="button"
                onClick={() => handleLocaleChange('id')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  locale === 'id'
                    ? 'bg-cyan-300 text-[#080a0d] font-semibold shadow-sm'
                    : 'text-white/60 hover:text-white'
                }`}
                aria-label="Pilih Bahasa Indonesia"
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => handleLocaleChange('en')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  locale === 'en'
                    ? 'bg-cyan-300 text-[#080a0d] font-semibold shadow-sm'
                    : 'text-white/60 hover:text-white'
                }`}
                aria-label="Switch to English"
              >
                EN
              </button>
            </div>

            <a
              href="https://monitor.raytech.cloud"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 border border-white/20 px-3.5 py-2 text-xs font-medium transition-colors hover:border-cyan-300/60 hover:text-cyan-200"
            >
              <span>{t.nav.signIn}</span>
              <ArrowUpRight className="size-3.5 text-cyan-300" />
            </a>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="grid size-10 place-items-center border border-white/15 text-white/80 transition-colors hover:border-white/30 md:hidden"
              aria-label={mobileMenuOpen ? 'Tutup Menu' : 'Buka Menu'}
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#080a0d] px-6 py-5 md:hidden">
            <div className="flex flex-col gap-4 text-base">
              <a
                href="#products"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-white/80 hover:text-cyan-300"
              >
                {t.nav.products}
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-white/80 hover:text-cyan-300"
              >
                {t.nav.pricing}
              </a>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-white/80 hover:text-cyan-300"
              >
                {t.nav.contact}
              </a>
              <a
                href="#labs"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-white/80 hover:text-cyan-300"
              >
                {t.nav.labs}
              </a>
              <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
                <a
                  href="https://monitor.raytech.cloud"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 border border-cyan-300/40 bg-cyan-300/10 py-2.5 text-center text-sm font-medium text-cyan-200 hover:bg-cyan-300/20"
                >
                  <span>{t.nav.signIn}</span>
                  <ArrowUpRight className="size-4" />
                </a>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* 2. HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-6 pb-20 pt-20 lg:px-10 lg:pb-28 lg:pt-28">
        <div className="pointer-events-none absolute -right-44 -top-56 size-[38rem] rounded-full bg-cyan-400/[0.06] blur-[120px]" />
        <div className="relative grid gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <SectionLabel>{t.hero.studioBadge}</SectionLabel>
            <h1 className="mt-8 max-w-4xl text-5xl font-medium leading-[1.04] tracking-[-0.055em] sm:text-7xl lg:text-[6.2rem]">
              {t.hero.headline1}<br />
              <span className="text-white/45">{t.hero.headline2}</span>
            </h1>
            <div className="mt-10 flex max-w-2xl flex-col justify-between gap-8 border-t border-white/10 pt-6 sm:flex-row sm:items-end">
              <p className="max-w-md text-base sm:text-lg leading-7 sm:leading-8 text-white/60">
                {t.hero.subhead}
              </p>
              <div className="flex flex-wrap items-center gap-6">
                <a
                  href="#products"
                  className="group inline-flex items-center gap-2 border-b border-white/25 pb-1 text-sm font-medium text-white/90 transition-colors hover:border-cyan-300/70 hover:text-white"
                >
                  {t.hero.exploreProducts}
                  <ArrowUpRight className="size-4 text-cyan-300 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </a>
                <a
                  href="#pricing"
                  className="pb-1 text-sm text-cyan-300/80 transition-colors hover:text-cyan-200 underline decoration-cyan-300/40 hover:decoration-cyan-300"
                >
                  {t.hero.viewPricing}
                </a>
              </div>
            </div>
          </div>

          {/* Ecosystem Card */}
          <div className="border border-white/[0.16] bg-white/[0.02] p-6 font-mono text-xs text-white/45 lg:mt-8">
            <div className="mb-6 flex items-center justify-between border-b border-white/[0.14] pb-4">
              <span className="tracking-wider">{t.hero.ecosystemTitle}</span>
              <span className="text-cyan-300">●</span>
            </div>
            {[
              { num: '01', name: 'Raytech Signal', status: t.hero.live, href: 'https://stock.raytech.cloud' },
              { num: '02', name: 'Raytech Monitor', status: t.hero.live, href: 'https://monitor.raytech.cloud' },
              { num: '03', name: 'Raytech Labs', status: t.hero.experiments, href: '#labs' },
            ].map((item) => (
              <a
                key={item.num}
                href={item.href}
                className="group flex items-center gap-4 border-b border-white/[0.08] py-4 transition-colors hover:bg-white/[0.02] last:border-0"
              >
                <span className="text-white/30">{item.num}</span>
                <span className="flex-1 text-white/75 group-hover:text-white">{item.name}</span>
                <span className={item.status === t.hero.live ? 'text-cyan-300' : 'text-white/40'}>
                  {item.status}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Metrics Row */}
        <div className="mt-16 grid grid-cols-1 border-y border-white/10 sm:grid-cols-3">
          <div className="py-5 text-sm text-white/45 sm:py-7">
            <span className="mr-2 text-lg tracking-tight text-white">{t.hero.stat1Number}</span> {t.hero.stat1Label}
          </div>
          <div className="border-t border-white/10 py-5 text-sm text-white/45 sm:border-l sm:border-t-0 sm:py-7 sm:pl-8">
            <span className="mr-2 text-lg tracking-tight text-white">{t.hero.stat2Number}</span> {t.hero.stat2Label}
          </div>
          <div className="border-t border-white/10 py-5 text-sm text-white/45 sm:border-l sm:border-t-0 sm:py-7 sm:pl-8">
            <span className="mr-2 text-lg tracking-tight text-white">{t.hero.stat3Number}</span> {t.hero.stat3Label}
          </div>
        </div>
      </section>

      {/* 3. PRODUCTS SECTION */}
      <section id="products" className="border-t border-white/[0.07] bg-[#0d1117]">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          {/* Section Header */}
          <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <SectionLabel>{t.products.label}</SectionLabel>
              <h2 className="mt-5 max-w-xl text-3xl font-medium tracking-[-0.04em] sm:text-5xl">
                {t.products.title}
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-white/55">
              {t.products.description}
            </p>
          </div>

          <div className="space-y-16 lg:space-y-24">
            {/* PRODUCT 1: RAYTECH SIGNAL (Transparent, no fictitious pricing) */}
            <div className="grid border border-white/[0.14] bg-[#11161d] lg:grid-cols-[0.95fr_1.05fr]">
              <div className="flex flex-col justify-between border-b border-white/10 p-7 sm:p-10 lg:border-b-0 lg:border-r">
                <div>
                  <div className="flex items-center justify-between">
                    <LiveBadge label={t.hero.live} />
                    <span className="font-mono text-xs text-white/35">{t.products.signal.tag}</span>
                  </div>
                  <h3 className="mt-6 text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                    {t.products.signal.title}
                  </h3>
                  <p className="mt-2 text-base text-cyan-300/90 font-normal">
                    {t.products.signal.tagline}
                  </p>
                  <p className="mt-6 text-sm leading-7 text-white/60">
                    {t.products.signal.description}
                  </p>
                  <div className="mt-4 rounded border border-cyan-400/20 bg-cyan-400/5 px-3 py-2 text-xs font-mono text-cyan-300/80">
                    ℹ {t.products.signal.pricingNote}
                  </div>
                  <div className="mt-8 flex flex-wrap gap-2 border-t border-white/10 pt-6">
                    {t.products.signal.features.map((feature) => (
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
                  <a
                    href="https://stock.raytech.cloud"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Buka Raytech Signal"
                    className="group inline-flex items-center gap-2 border-b border-white/25 pb-1 text-sm font-medium text-white/90 transition-colors hover:border-cyan-300/70 hover:text-white"
                  >
                    {t.products.signal.cta} →
                    <ArrowUpRight className="size-4 text-cyan-300 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </a>
                  <span className="font-mono text-xs text-white/35">stock.raytech.cloud</span>
                </div>
              </div>

              {/* Signal Mock Preview */}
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
                      <span>HARGA</span>
                      <p className="mt-1 text-sm font-medium text-white/85">Rp9.450</p>
                    </div>
                    <div>
                      <span>TEKNIKAL</span>
                      <p className="mt-1 text-sm font-medium text-cyan-300">BUY</p>
                    </div>
                    <div>
                      <span>FOREIGN FLOW</span>
                      <p className="mt-1 text-sm font-medium text-white/85">+48.2B</p>
                    </div>
                  </div>
                  <div className="mt-5 h-32 border-b border-white/[0.07] py-2">
                    <svg viewBox="0 0 600 130" className="h-full w-full" role="img" aria-label="Grafik Pasar">
                      <defs>
                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#67e8f9" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path d="M0 104 C45 90 62 105 102 88 S160 98 205 69 S260 82 308 58 S360 75 402 48 S468 61 510 28 S560 38 600 12 L600 130 L0 130 Z" fill="url(#chartGradient)" />
                      <path d="M0 104 C45 90 62 105 102 88 S160 98 205 69 S260 82 308 58 S360 75 402 48 S468 61 510 28 S560 38 600 12" fill="none" stroke="currentColor" strokeWidth="2" className="text-cyan-300" />
                    </svg>
                  </div>
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="border border-white/10 bg-white/[0.02] p-3">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-white/35">BROKER SUMMARY</p>
                      <p className="mt-1.5 text-xs text-white/80">Akumulasi foreign desks (KZ, AK, ZP)</p>
                    </div>
                    <div className="border border-white/10 bg-white/[0.02] p-3">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-white/35">SIGNAL AI</p>
                      <p className="mt-1.5 text-xs text-cyan-300">Struktur breakout terkonfirmasi</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* PRODUCT 2: RAYTECH MONITOR (Prominently featured) */}
            <div className="grid border border-white/[0.14] bg-[#11161d] lg:grid-cols-[1.05fr_0.95fr]">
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
                        <span className="text-sm font-medium tracking-tight text-white/90">
                          {t.footer.allOperational}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-cyan-300/80">GLOBAL PROBES</span>
                  </div>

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

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="border border-white/10 bg-white/[0.02] p-3">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-white/35">AVG RESPONSE</p>
                      <p className="mt-1 text-lg font-medium text-white/85">142 ms</p>
                    </div>
                    <div className="border border-white/10 bg-white/[0.02] p-3">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-white/35">INSIDEN</p>
                      <p className="mt-1 text-lg font-medium text-cyan-300">0 Aktif</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Product Info (Right) */}
              <div className="order-1 flex flex-col justify-between p-7 sm:p-10 lg:order-2">
                <div>
                  <div className="flex items-center justify-between">
                    <LiveBadge label={t.hero.live} />
                    <span className="font-mono text-xs text-white/35">{t.products.monitor.tag}</span>
                  </div>
                  <h3 className="mt-6 text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                    {t.products.monitor.title}
                  </h3>
                  <p className="mt-2 text-base text-cyan-300/90 font-normal">
                    {t.products.monitor.tagline}
                  </p>
                  <p className="mt-6 text-sm leading-7 text-white/60">
                    {t.products.monitor.description}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-2 border-t border-white/10 pt-6">
                    {t.products.monitor.features.map((feature) => (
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
                  <a
                    href="#pricing"
                    className="group inline-flex items-center gap-2 border-b border-cyan-300/60 pb-1 text-sm font-medium text-cyan-200 transition-colors hover:border-cyan-300 hover:text-white"
                  >
                    {t.hero.viewPricing} →
                  </a>
                  <a
                    href="https://monitor.raytech.cloud"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Buka Raytech Monitor"
                    className="font-mono text-xs text-white/50 hover:text-white transition-colors"
                  >
                    monitor.raytech.cloud
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PRICING SECTION (Dedicated Raytech Monitor Plans) */}
      <section id="pricing" className="border-t border-white/[0.07] bg-[#080a0d]">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <SectionLabel>{t.pricing.label}</SectionLabel>
            <h2 className="mt-4 text-3xl font-medium tracking-tight sm:text-5xl">
              {t.pricing.title}
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-7 text-white/60">
              {t.pricing.subtitle}
            </p>
          </div>

          {/* Pricing Grid */}
          <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-2 max-w-5xl mx-auto">
            {/* PLAN 1: FREE */}
            <div className="flex flex-col justify-between border border-white/[0.14] bg-[#0d1117] p-8 sm:p-10 transition-all hover:border-white/30">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-wider uppercase px-2.5 py-1 rounded bg-white/[0.05] border border-white/10 text-white/60">
                    {t.pricing.free.badge}
                  </span>
                  <span className="font-mono text-xs text-white/40">RAYTECH MONITOR</span>
                </div>
                <h3 className="mt-6 text-2xl font-medium text-white">
                  {t.pricing.free.name}
                </h3>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-semibold tracking-tight text-white">
                    {t.pricing.free.price}
                  </span>
                  <span className="font-mono text-xs text-white/40">
                    {t.pricing.free.period}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-6 text-white/60">
                  {t.pricing.free.description}
                </p>

                <ul className="mt-8 space-y-3.5 border-t border-white/10 pt-6 text-sm text-white/75">
                  {t.pricing.free.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-3">
                      <Check className="size-4 text-cyan-300 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-10 pt-6 border-t border-white/10">
                <a
                  href="https://monitor.raytech.cloud"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-3 text-center text-sm font-medium text-white border border-white/20 bg-white/[0.03] transition-colors hover:border-cyan-300 hover:text-cyan-200"
                >
                  {t.pricing.free.cta} →
                </a>
              </div>
            </div>

            {/* PLAN 2: PRO */}
            <div className="relative flex flex-col justify-between border-2 border-cyan-400/40 bg-[#11161d] p-8 sm:p-10 shadow-2xl shadow-cyan-950/30">
              <div className="absolute -top-3.5 left-8">
                <span className="bg-cyan-300 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#080a0d] shadow-sm">
                  {t.pricing.pro.badge}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-mono text-xs text-cyan-300 font-semibold">
                    PRO LEVEL MONITORING
                  </span>
                  <span className="font-mono text-xs text-white/40">RAYTECH MONITOR</span>
                </div>
                <h3 className="mt-6 text-2xl font-medium text-white">
                  {t.pricing.pro.name}
                </h3>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-semibold tracking-tight text-cyan-300">
                    {t.pricing.pro.price}
                  </span>
                  <span className="font-mono text-sm text-white/60">
                    {t.pricing.pro.period}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-6 text-white/70">
                  {t.pricing.pro.description}
                </p>

                <div className="mt-4 rounded border border-cyan-300/20 bg-cyan-300/5 p-3 text-xs text-cyan-200/90 leading-5">
                  ✓ {t.pricing.pro.renewalNote}
                </div>

                <ul className="mt-8 space-y-3.5 border-t border-white/10 pt-6 text-sm text-white/85">
                  {t.pricing.pro.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-3">
                      <Check className="size-4 text-cyan-300 shrink-0 mt-0.5" />
                      <span className="font-medium">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-10 pt-6 border-t border-white/10">
                <a
                  href="https://monitor.raytech.cloud/settings/billing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-3.5 text-center text-sm font-semibold text-[#080a0d] bg-cyan-300 transition-all hover:bg-cyan-200 shadow-lg shadow-cyan-300/10"
                >
                  {t.pricing.pro.cta} →
                </a>
                <p className="mt-3 text-center text-[11px] font-mono text-white/40">
                  Checkout aman via Duitku Gateway & QRIS
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CONTACT & BUSINESS INFORMATION (A2 - Duitku Merchant Verification Requirement) */}
      <section id="contact" className="border-t border-white/[0.07] bg-[#0d1117]">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <div className="max-w-3xl">
            <SectionLabel>{t.contact.label}</SectionLabel>
            <h2 className="mt-5 text-3xl font-medium tracking-tight sm:text-5xl">
              {t.contact.title}
            </h2>
            <p className="mt-4 text-base leading-7 text-white/60">
              {t.contact.subtitle}
            </p>
          </div>

          {/* Contact Details Grid */}
          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Box 1: Support Email */}
            <div className="border border-white/[0.12] bg-[#11161d] p-6 transition-colors hover:border-cyan-300/30">
              <div className="flex size-10 items-center justify-center rounded border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 mb-5">
                <Mail className="size-5" />
              </div>
              <h3 className="text-base font-medium text-white">{t.contact.supportEmailTitle}</h3>
              <p className="mt-2 text-xs leading-5 text-white/50">{t.contact.supportEmailDesc}</p>
              <div className="mt-4 pt-4 border-t border-white/10">
                <a
                  href={`mailto:${businessInfo.supportEmail}`}
                  className="font-mono text-xs text-cyan-300 hover:underline block break-all font-semibold"
                >
                  {businessInfo.supportEmail}
                </a>
              </div>
            </div>

            {/* Box 2: Support Phone */}
            <div className="border border-white/[0.12] bg-[#11161d] p-6 transition-colors hover:border-cyan-300/30">
              <div className="flex size-10 items-center justify-center rounded border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 mb-5">
                <Phone className="size-5" />
              </div>
              <h3 className="text-base font-medium text-white">{t.contact.supportPhoneTitle}</h3>
              <p className="mt-2 text-xs leading-5 text-white/50">{t.contact.supportPhoneDesc}</p>
              <div className="mt-4 pt-4 border-t border-white/10">
                <a
                  href={`tel:${businessInfo.supportPhone.replace(/[^0-9+]/g, '')}`}
                  className="font-mono text-xs text-cyan-300 hover:underline block font-semibold"
                >
                  {businessInfo.supportPhone}
                </a>
              </div>
            </div>

            {/* Box 3: Business Address */}
            <div className="border border-white/[0.12] bg-[#11161d] p-6 transition-colors hover:border-cyan-300/30">
              <div className="flex size-10 items-center justify-center rounded border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 mb-5">
                <MapPin className="size-5" />
              </div>
              <h3 className="text-base font-medium text-white">{t.contact.addressTitle}</h3>
              <p className="mt-2 text-xs leading-5 text-white/50">{t.contact.addressDesc}</p>
              <div className="mt-4 pt-4 border-t border-white/10">
                <address className="not-italic font-mono text-xs text-white/80 leading-5">
                  {businessInfo.businessAddress}<br />
                  {businessInfo.city}, {businessInfo.province} {businessInfo.postalCode}<br />
                  {businessInfo.country}
                </address>
              </div>
            </div>

            {/* Box 4: Operating Hours */}
            <div className="border border-white/[0.12] bg-[#11161d] p-6 transition-colors hover:border-cyan-300/30">
              <div className="flex size-10 items-center justify-center rounded border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 mb-5">
                <Clock className="size-5" />
              </div>
              <h3 className="text-base font-medium text-white">{t.contact.operatingHoursTitle}</h3>
              <p className="mt-2 text-xs leading-5 text-white/50">{t.contact.operatingHoursDesc}</p>
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="font-mono text-xs text-cyan-300 font-semibold">
                  {businessInfo.operatingHours}
                </p>
              </div>
            </div>
          </div>

          {/* Legal Compliance Banner */}
          <div className="mt-12 border border-white/10 bg-[#080a0d] p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-cyan-300 text-xs font-mono uppercase tracking-wider mb-2">
                  <ShieldCheck className="size-4" />
                  <span>{t.contact.legalLinksTitle}</span>
                </div>
                <p className="text-xs leading-6 text-white/60 max-w-2xl">
                  {t.contact.paymentNotice}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                <a
                  href="https://monitor.raytech.cloud/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/80 hover:text-cyan-300 underline underline-offset-4"
                >
                  {t.contact.termsLink}
                </a>
                <span className="text-white/20">•</span>
                <a
                  href="https://monitor.raytech.cloud/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/80 hover:text-cyan-300 underline underline-offset-4"
                >
                  {t.contact.privacyLink}
                </a>
                <span className="text-white/20">•</span>
                <a
                  href="https://monitor.raytech.cloud/refund"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/80 hover:text-cyan-300 underline underline-offset-4"
                >
                  {t.contact.refundLink}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. DESIGN PHILOSOPHY SECTION */}
      <section className="border-t border-white/[0.07] bg-[#080a0d]">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <div>
            <SectionLabel>{t.philosophy.label}</SectionLabel>
            <h2 className="mt-5 text-3xl font-medium tracking-[-0.035em] sm:text-5xl">
              {t.philosophy.title}
            </h2>
            <p className="mt-4 max-w-xl text-base text-white/60">
              {t.philosophy.subtitle}
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { num: '01', title: t.philosophy.p1Title, desc: t.philosophy.p1Desc },
              { num: '02', title: t.philosophy.p2Title, desc: t.philosophy.p2Desc },
              { num: '03', title: t.philosophy.p3Title, desc: t.philosophy.p3Desc },
              { num: '04', title: t.philosophy.p4Title, desc: t.philosophy.p4Desc },
            ].map((item) => (
              <div
                key={item.num}
                className="border border-white/[0.12] bg-[#0d1117] p-6 transition-colors hover:border-cyan-300/30"
              >
                <span className="font-mono text-xs text-cyan-300/70">{item.num}</span>
                <h3 className="mt-4 text-lg font-medium text-white/90">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-white/50">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. RAYTECH LABS SECTION */}
      <section id="labs" className="border-t border-white/[0.07] bg-[#0d1117]">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-28">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <SectionLabel>{t.labs.label}</SectionLabel>
              <h2 className="mt-5 max-w-xl text-4xl font-medium tracking-[-0.04em] sm:text-6xl">
                {t.labs.title}
              </h2>
              <p className="mt-6 max-w-xl text-base leading-7 text-white/60">
                {t.labs.subtitle}
              </p>
            </div>
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-white/35">
              INTERNAL EXPLORATION
            </span>
          </div>

          <div className="mt-14 grid border-y border-white/10 md:grid-cols-3">
            {[
              { num: '01', title: t.labs.item1, note: t.labs.item1Desc },
              { num: '02', title: t.labs.item2, note: t.labs.item2Desc },
              { num: '03', title: t.labs.item3, note: t.labs.item3Desc },
            ].map((lab) => (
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

      {/* 8. FOOTER */}
      <footer className="border-t border-white/10 bg-[#080a0d]">
        <div className="mx-auto flex max-w-7xl flex-col gap-12 px-6 py-16 lg:px-10">
          <div className="flex flex-col justify-between gap-10 md:flex-row">
            <div>
              <a href="#top" className="flex items-center gap-3 transition-opacity hover:opacity-90" aria-label="Raytech home">
                <BrandMark />
                <span className="text-sm font-semibold tracking-[0.24em]">RAYTECH</span>
              </a>
              <p className="mt-4 max-w-xs text-xs leading-6 text-white/50">
                {t.footer.studioDesc}
              </p>
              <div className="mt-4 flex items-center gap-2">
                <span className="text-xs font-mono text-white/40">Bahasa:</span>
                <button
                  type="button"
                  onClick={() => handleLocaleChange('id')}
                  className={`text-xs font-mono px-2 py-0.5 rounded ${locale === 'id' ? 'text-cyan-300 font-bold bg-white/10' : 'text-white/50 hover:text-white'}`}
                >
                  Indonesia
                </button>
                <span className="text-white/20">/</span>
                <button
                  type="button"
                  onClick={() => handleLocaleChange('en')}
                  className={`text-xs font-mono px-2 py-0.5 rounded ${locale === 'en' ? 'text-cyan-300 font-bold bg-white/10' : 'text-white/50 hover:text-white'}`}
                >
                  English
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-12 gap-y-6 text-sm text-white/60 sm:grid-cols-3">
              <div>
                <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/30">
                  {t.footer.productsTitle}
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
                  <a
                    className="block text-xs text-cyan-300/80 transition-colors hover:text-cyan-200"
                    href="#pricing"
                  >
                    {t.nav.pricing}
                  </a>
                </div>
              </div>

              <div>
                <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/30">
                  {t.footer.legalTitle}
                </p>
                <div className="space-y-2">
                  <a
                    className="block text-xs text-white/70 transition-colors hover:text-cyan-300"
                    href="https://monitor.raytech.cloud/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.contact.termsLink}
                  </a>
                  <a
                    className="block text-xs text-white/70 transition-colors hover:text-cyan-300"
                    href="https://monitor.raytech.cloud/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.contact.privacyLink}
                  </a>
                  <a
                    className="block text-xs text-white/70 transition-colors hover:text-cyan-300"
                    href="https://monitor.raytech.cloud/refund"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.contact.refundLink}
                  </a>
                </div>
              </div>

              <div>
                <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/30">
                  {t.footer.statusTitle}
                </p>
                <div className="flex items-center gap-2 font-mono text-xs text-white/70">
                  <span className="size-1.5 rounded-full bg-cyan-300" />
                  <span>{t.footer.allOperational}</span>
                </div>
                <div className="mt-3">
                  <a
                    href="#contact"
                    className="text-xs text-white/50 hover:text-cyan-300 font-mono transition-colors block"
                  >
                    {businessInfo.supportEmail}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between font-mono">
            <span>{t.footer.copyright}</span>
            <span>{businessInfo.legalName} • {t.footer.badge}</span>
          </div>
        </div>
      </footer>
    </main>
  )
}
