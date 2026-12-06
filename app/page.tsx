'use client'

import { useState, useEffect } from 'react'
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  MessageCircle,
  Menu,
  X,
  Mail,
  Phone,
  MapPin,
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
    <span
      aria-hidden="true"
      className="grid size-8 place-items-center border border-cyan-300/50 text-sm font-semibold text-cyan-300 select-none bg-cyan-300/5"
    >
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

  useEffect(() => {
    const saved = localStorage.getItem('raytech_landing_locale') as Locale | null
    if (saved && (saved === 'id' || saved === 'en')) {
      setLocale(saved)
      document.documentElement.lang = saved
    }
  }, [])

  const handleLocaleChange = (newLocale: Locale) => {
    setLocale(newLocale)
    document.documentElement.lang = newLocale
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

            <a className="transition-colors hover:text-white" href="#contact">
              {t.nav.contact}
            </a>
            <a className="transition-colors hover:text-white" href="#policies">
              {locale === 'id' ? 'Kebijakan' : 'Policies'}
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
                aria-pressed={locale === 'id'}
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
                aria-pressed={locale === 'en'}
              >
                EN
              </button>
            </div>

            <a
              href="#products"
              className="hidden sm:inline-flex items-center gap-1.5 border border-cyan-300/40 bg-cyan-300/10 px-3.5 py-2 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-300/20"
            >
              <span>{t.nav.exploreBtn}</span>
              <ArrowUpRight className="size-3.5" />
            </a>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="grid size-10 place-items-center border border-white/15 text-white/80 transition-colors hover:border-white/30 md:hidden"
              aria-label={mobileMenuOpen ? 'Tutup Menu' : 'Buka Menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div id="mobile-navigation" className="border-t border-white/10 bg-[#080a0d] px-6 py-5 md:hidden">
            <div className="flex flex-col gap-4 text-base">
              <a
                href="#products"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-white/80 hover:text-cyan-300"
              >
                {t.nav.products}
              </a>

              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-white/80 hover:text-cyan-300"
              >
                {t.nav.contact}
              </a>
              <div className="py-2 border-y border-white/10 flex flex-col gap-1.5 font-mono text-xs">
                <span className="text-white/40 text-[10px] uppercase tracking-wider">{locale === 'id' ? 'Kebijakan Layanan' : 'Legal Policies'}</span>
                <a href="/terms" onClick={() => setMobileMenuOpen(false)} className="text-white/70 hover:text-cyan-300">
                  {locale === 'id' ? 'Syarat & Ketentuan' : 'Terms of Service'}
                </a>
                <a href="/privacy" onClick={() => setMobileMenuOpen(false)} className="text-white/70 hover:text-cyan-300">
                  {locale === 'id' ? 'Kebijakan Privasi' : 'Privacy Policy'}
                </a>
                <a href="/refund" onClick={() => setMobileMenuOpen(false)} className="text-white/70 hover:text-cyan-300">
                  {locale === 'id' ? 'Kebijakan Refund' : 'Refund Policy'}
                </a>
              </div>
              <a
                href="#labs"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-white/80 hover:text-cyan-300"
              >
                {t.nav.labs}
              </a>
              <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
                <a
                  href="https://stock.raytech.cloud"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between border border-cyan-300/30 bg-cyan-300/10 px-4 py-2.5 text-sm font-medium text-cyan-200 hover:bg-cyan-300/20"
                >
                  <span className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-cyan-300 animate-pulse" />
                    Raytech Signal
                  </span>
                  <ArrowUpRight className="size-4 text-cyan-300" />
                </a>
                <a
                  href="https://monitor.raytech.cloud"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white/90 hover:border-cyan-300/40 hover:text-cyan-200"
                >
                  <span>Raytech Monitor</span>
                  <ArrowUpRight className="size-4 text-cyan-300" />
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
                  href="/chat"
                  className="group inline-flex items-center gap-2 border-b border-white/25 pb-1 text-sm font-medium text-white/90 transition-colors hover:border-cyan-300/70 hover:text-white"
                >
                  {t.hero.tryFree}
                  <ArrowUpRight className="size-4 text-cyan-300 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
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
              { num: '03', name: 'Raytech Chat', status: t.labs.available, href: '/chat' },
              { num: '04', name: 'Raytech Labs', status: t.hero.experiments, href: '#labs' },
            ].map((item) => (
              <a
                key={item.num}
                href={item.href}
                className="group flex items-center gap-4 border-b border-white/[0.08] py-4 transition-colors hover:bg-white/[0.02] last:border-0"
              >
                <span className="text-white/30">{item.num}</span>
                <span className="flex-1 text-white/75 group-hover:text-white">{item.name}</span>
                <span className={item.status === t.hero.experiments ? 'text-white/60' : 'text-cyan-300'}>
                  {item.status}
                </span>
              </a>
            ))}
          </div>
        </div>

      </section>

      <section aria-labelledby="chat-banner-title" className="mx-auto max-w-7xl px-6 pb-14 lg:px-10 lg:pb-20">
        <div className="grid gap-8 rounded-2xl border border-white/10 bg-[#0d1117] px-4 py-8 sm:px-8 sm:py-10 lg:grid-cols-2 lg:items-center lg:gap-10 xl:gap-14 xl:px-14 xl:py-16">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-sm text-white/75">
              <span className="rounded-full bg-cyan-300/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-300">{t.chatBanner.badge}</span>
              <span>{t.chatBanner.label}</span>
            </div>
            <h2 id="chat-banner-title" className="mt-5 text-3xl font-medium leading-[1.08] tracking-[-0.04em] text-white sm:text-[2.75rem] xl:text-5xl">
              {t.chatBanner.title}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">{t.chatBanner.description}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href="/chat" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-[#080a0d] hover:bg-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 active:bg-cyan-400 sm:px-5">
                {t.chatBanner.cta}
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </a>
              <a href="/chat#image-generation-panel" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-cyan-300/40 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 active:bg-cyan-300/15 sm:px-5">
                {t.chatBanner.imageCta}
              </a>
            </div>
            <p className="mt-3 text-sm text-white/65">{t.chatBanner.note}</p>
          </div>

          <figure className="min-w-0 rounded-xl border border-white/10 bg-[#080a0d]">
            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-3 sm:px-4">
              <span className="flex items-center gap-2.5 text-sm font-semibold text-white">
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-cyan-300/10 text-cyan-300">
                  <MessageCircle aria-hidden="true" className="size-4" />
                </span>
                Raytech Chat<span className="sr-only">: {t.chatBanner.preview}</span>
              </span>
              <span className="rounded-full border border-white/15 px-2 py-0.5 text-xs text-white/65">Beta</span>
            </figcaption>
            <div className="flex flex-col gap-3 px-3 py-4 text-sm leading-relaxed sm:px-4">
              <p className="max-w-[90%] self-end rounded-xl rounded-br-sm bg-[#17232b] px-3 py-2.5 text-white sm:max-w-[82%]">
                <span className="sr-only">{t.chatBanner.user}: </span>{t.chatBanner.prompt}
              </p>
              <div className="max-w-[95%] self-start rounded-xl rounded-bl-sm border border-white/10 bg-[#0d1117] px-3 py-2.5 text-white/85 sm:max-w-[90%]">
                <p><span className="sr-only">Raytech Chat: </span>{t.chatBanner.replyIntro}</p>
                <p className="mt-2">{t.chatBanner.reply}</p>
              </div>
            </div>
            <a href="/chat" className="mx-3 mb-3 flex items-center justify-between gap-2 rounded-lg border border-white/15 py-1 pl-3 pr-1 text-sm text-white/70 hover:border-cyan-300/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 active:bg-cyan-300/10 sm:mx-4 sm:mb-4">
              <span>{t.chatBanner.openChat}</span>
              <span className="grid size-11 shrink-0 place-items-center rounded-md bg-cyan-300 text-[#080a0d]">
                <ArrowUp aria-hidden="true" className="size-4" />
              </span>
            </a>
          </figure>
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
                    <LiveBadge label={t.products.signal.badge} />
                  </div>
                  <h3 className="mt-6 text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                    {t.products.signal.title}
                  </h3>
                  <p className="mt-2 text-base text-cyan-300/90 font-normal">
                    {t.products.signal.description}
                  </p>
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

                    className="group inline-flex items-center gap-2 border-b border-white/25 pb-1 text-sm font-medium text-white/90 transition-colors hover:border-cyan-300/70 hover:text-white"
                  >
                    {t.products.signal.cta}
                    <ArrowUpRight aria-hidden="true" className="size-4 text-cyan-300 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </a>
                  <span className="font-mono text-xs text-white/35">stock.raytech.cloud</span>
                </div>
              </div>

              {/* Signal Mock Preview */}
              <div className="p-5 sm:p-8">
                <div className="border border-white/[0.12] bg-[#080a0d] p-5 sm:p-7">
                  <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-cyan-300/80">
                        {t.products.signal.sampleLabel}
                      </p>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-white/40">
                        RAYTECH SIGNAL / MARKET INTELLIGENCE
                      </p>
                      <div className="mt-3 flex items-baseline gap-3">
                        <span className="text-3xl font-medium tracking-tight">BBCA</span>
                        <span className="font-mono text-xs text-cyan-300 font-semibold">+0,98%</span>
                        <span className="text-xs text-white/40">PT Bank Central Asia Tbk</span>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-cyan-300/80">CONTOH / IDX</span>
                  </div>
                  <div className="mt-6 grid grid-cols-1 gap-3 border-b border-white/[0.08] pb-5 font-mono text-[10px] uppercase tracking-[0.08em] text-white/40 sm:grid-cols-3">
                    <div>
                      <span>HARGA</span>
                      <p className="mt-1 text-sm font-medium text-white/85">Rp5.175</p>
                    </div>
                    <div>
                      <span>TEKNIKAL</span>
                      <p className="mt-1 text-sm font-medium text-cyan-300">BULLISH</p>
                    </div>
                    <div>
                      <span>FOREIGN FLOW</span>
                      <p className="mt-1 text-sm font-medium text-white/85">Rp68,4 Miliar</p>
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
                      <p className="mt-1.5 text-xs text-white/80">Top buyer KZ · Rp42,8 Miliar @ 5.120</p>
                    </div>
                    <div className="border border-white/10 bg-white/[0.02] p-3">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-white/35">SIGNAL AI</p>
                      <p className="mt-1.5 text-xs text-cyan-300">EMA 20 5.050 · EMA 50 4.975</p>
                      <p className="mt-1 text-[10px] leading-4 text-white/60">{t.products.signal.signalDisclaimer}</p>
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
                  <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-cyan-300/80">
                        {t.products.monitor.sampleLabel}
                      </p>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-white/40">
                        RAYTECH MONITOR / OVERVIEW
                      </p>
                    </div>
                    <span className="font-mono text-[10px] text-white/60">DASHBOARD</span>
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
                      <span>CONTOH RIWAYAT 30 HARI</span>
                      <span className="text-cyan-300">DATA ILUSTRASI</span>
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
                    <LiveBadge label={t.products.monitor.badge} />
                  </div>
                  <h3 className="mt-6 text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                    {t.products.monitor.title}
                  </h3>
                  <p className="mt-2 text-base text-cyan-300/90 font-normal">
                    {t.products.monitor.description}
                  </p>
                  <p className="mt-4 font-mono text-xs font-semibold text-cyan-300">
                    {t.products.monitor.priceSummary}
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
                    href="https://monitor.raytech.cloud"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center border border-cyan-300/40 bg-cyan-300/10 px-4 py-2 text-sm font-medium text-cyan-200 transition-colors hover:bg-cyan-300/20"
                  >
                    {t.products.monitor.cta}{' '}<span aria-hidden="true">→</span>
                  </a>
                  <span className="font-mono text-xs text-white/60">monitor.raytech.cloud</span>
                </div>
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
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/65">
                      {t.labs.comingSoon}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-medium text-white/85">{lab.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/65">{lab.note}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="/chat" className="inline-flex min-h-11 items-center rounded-sm border border-cyan-300/40 px-3 text-sm font-medium text-cyan-200 hover:bg-cyan-300/10 focus-visible:outline-2 focus-visible:outline-cyan-300">
              {t.labs.chatCta}
            </a>
            <a
              href={`mailto:${businessInfo.supportEmail}`}
              className="inline-flex min-h-11 items-center border-b border-cyan-300/50 text-sm font-medium text-cyan-200 transition-colors hover:border-cyan-200 hover:text-white"
            >
              {t.labs.contactCta}
            </a>
          </div>
        </div>
      </section>

      {/* 7. CONTACT & BUSINESS INFORMATION (Positioned immediately above footer) */}
      <section id="contact" className="border-t border-white/[0.07] bg-[#0d1117]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
          <div className="max-w-3xl">
            <SectionLabel>{t.contact.label}</SectionLabel>
            <h2 className="mt-5 text-3xl font-medium tracking-tight sm:text-4xl">
              {t.contact.title}
            </h2>
            <p className="mt-4 text-sm leading-7 text-white/60">
              {t.contact.subtitle}
            </p>
          </div>

          {/* Contact Details Grid (3-column layout) */}
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Box 1: Support Email */}
            <div className="border border-white/[0.12] bg-[#11161d] p-6 transition-colors hover:border-cyan-300/30 flex flex-col justify-between">
              <div>
                <div className="flex size-10 items-center justify-center rounded border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 mb-5">
                  <Mail className="size-5" />
                </div>
                <h3 className="text-base font-medium text-white">{t.contact.supportEmailTitle}</h3>
                <p className="mt-2 text-xs leading-5 text-white/50">{t.contact.supportEmailDesc}</p>
              </div>
              <div className="mt-4 pt-4 border-t border-white/10">
                <a
                  href={`mailto:${businessInfo.supportEmail}`}
                  className="font-mono text-xs text-cyan-300 hover:underline block break-all font-semibold"
                >
                  {businessInfo.supportEmail}
                </a>
              </div>
            </div>

            {/* Box 2: Official Phone / WhatsApp */}
            <div className="border border-white/[0.12] bg-[#11161d] p-6 transition-colors hover:border-cyan-300/30 flex flex-col justify-between">
              <div>
                <div className="flex size-10 items-center justify-center rounded border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 mb-5">
                  <Phone className="size-5" />
                </div>
                <h3 className="text-base font-medium text-white">{t.contact.supportPhoneTitle}</h3>
                <p className="mt-2 text-xs leading-5 text-white/50">{t.contact.supportPhoneDesc}</p>
              </div>
              <div className="mt-4 pt-4 border-t border-white/10">
                <a
                  href={businessInfo.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-xs text-cyan-300 hover:underline block font-semibold"
                >
                  {businessInfo.supportPhone}
                </a>
              </div>
            </div>

            {/* Box 3: Operating Business Address */}
            <div className="border border-white/[0.12] bg-[#11161d] p-6 transition-colors hover:border-cyan-300/30 flex flex-col justify-between">
              <div>
                <div className="flex size-10 items-center justify-center rounded border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 mb-5">
                  <MapPin className="size-5" />
                </div>
                <h3 className="text-base font-medium text-white">{t.contact.addressTitle}</h3>
                <p className="mt-2 text-xs leading-5 text-white/50">{t.contact.addressDesc}</p>
              </div>
              <div className="mt-4 pt-4 border-t border-white/10">
                <address className="not-italic font-mono text-xs text-white/80 leading-5">
                  {businessInfo.businessAddress}<br />
                  {businessInfo.country}
                </address>
              </div>
            </div>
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
                  aria-pressed={locale === 'id'}
                >
                  Indonesia
                </button>
                <span className="text-white/20">/</span>
                <button
                  type="button"
                  onClick={() => handleLocaleChange('en')}
                  className={`text-xs font-mono px-2 py-0.5 rounded ${locale === 'en' ? 'text-cyan-300 font-bold bg-white/10' : 'text-white/50 hover:text-white'}`}
                  aria-pressed={locale === 'en'}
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

                </div>
              </div>

              <div id="policies">
                <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/30">
                  {t.footer.legalTitle}
                </p>
                <div className="space-y-2">
                  <a
                    className="block text-xs text-white/70 transition-colors hover:text-cyan-300"
                    href="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.contact.termsLink}
                  </a>
                  <a
                    className="block text-xs text-white/70 transition-colors hover:text-cyan-300"
                    href="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.contact.privacyLink}
                  </a>
                  <a
                    className="block text-xs text-white/70 transition-colors hover:text-cyan-300"
                    href="/refund"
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
                <a
                  href="https://monitor.raytech.cloud/status/raytech-operational"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 font-mono text-xs text-white/70 transition-colors hover:text-cyan-300"
                >
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-cyan-300" />
                  <span>{t.footer.statusLink}</span>
                </a>
                <div className="mt-1">
                  <a
                    href={`mailto:${businessInfo.supportEmail}`}
                    className="block text-xs font-mono text-white/50 transition-colors hover:text-cyan-300"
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
