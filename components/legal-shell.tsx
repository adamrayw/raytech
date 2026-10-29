'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowLeft, Sparkles } from 'lucide-react'

interface LegalShellProps {
  title: string
  subtitle: string
  lastUpdated: string
  badgeText?: string
  children: React.ReactNode
}

function BrandMark() {
  return (
    <span className="grid size-8 place-items-center border border-cyan-300/50 text-sm font-semibold text-cyan-300 select-none bg-cyan-300/5">
      R
    </span>
  )
}

export function LegalShell({
  title,
  subtitle,
  lastUpdated,
  badgeText = 'LEGAL & COMPLIANCE',
  children,
}: LegalShellProps) {
  return (
    <div className="min-h-screen bg-[#080a0d] text-white flex flex-col font-sans antialiased selection:bg-cyan-300 selection:text-[#080a0d]">
      {/* Top Header Navigation */}
      <header className="border-b border-white/[0.08] bg-[#0d1117]/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-mono text-white/60 hover:text-cyan-300 transition-colors no-underline group"
              aria-label="Kembali ke beranda Raytech"
            >
              <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
              <span>Beranda</span>
            </Link>

            <span className="text-white/20">/</span>

            <Link href="/" className="flex items-center gap-3 no-underline text-white">
              <BrandMark />
              <span className="text-sm font-semibold tracking-[0.24em]">RAYTECH</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://monitor.raytech.cloud"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono text-white/80 hover:text-cyan-300 border border-white/15 bg-white/[0.04] transition-colors"
            >
              <span>Raytech Monitor</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 md:py-16">
        {/* Document Header */}
        <header className="mb-10 pb-8 border-b border-white/[0.08]">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-cyan-400/30 bg-cyan-400/5 text-cyan-300 font-mono text-[10px] tracking-widest uppercase mb-4">
            <Sparkles size={11} />
            <span>{badgeText}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-white mb-3">
            {title}
          </h1>

          <p className="text-sm sm:text-base text-white/60 leading-relaxed m-0 max-w-2xl">
            {subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-5 text-xs font-mono text-white/40">
            <span>Terakhir diperbarui: {lastUpdated}</span>
            <span>&bull;</span>
            <span>Bahasa: Bahasa Indonesia (Resmi)</span>
          </div>
        </header>

        {/* Legal Body */}
        <article className="prose prose-invert max-w-none text-xs sm:text-sm text-white/80 leading-relaxed space-y-8">
          {children}
        </article>
      </main>

      {/* Bottom Footer */}
      <footer className="border-t border-white/[0.08] bg-[#050709] text-xs text-white/50 py-10 px-6">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-cyan-300 transition-colors no-underline">
              Kebijakan Privasi
            </Link>
            <Link href="/terms" className="hover:text-cyan-300 transition-colors no-underline">
              Syarat &amp; Ketentuan
            </Link>
            <Link href="/refund" className="hover:text-cyan-300 transition-colors no-underline">
              Kebijakan Refund
            </Link>
            <Link href="/#contact" className="hover:text-cyan-300 transition-colors no-underline">
              Kontak Usaha
            </Link>
          </div>
          <span className="text-white/30">&copy; 2026 Raytech Cloud Services &bull; All rights reserved.</span>
        </div>
      </footer>
    </div>
  )
}
