import {
  ArrowUpRight,
  BarChart3,
  Bot,
  Check,
  Code2,
  Command,
  Gauge,
  Menu,
  Play,
  Settings2,
  Sparkles,
  Workflow,
} from 'lucide-react'

const products = [
  {
    icon: Bot,
    index: '01',
    title: 'AI systems',
    description: 'Tools that turn ideas into action, from intelligent assistants to focused agents.',
    tag: 'Intelligence',
  },
  {
    icon: BarChart3,
    index: '02',
    title: 'Market signal',
    description: 'A clearer view of the markets with data, context, and signal over noise.',
    tag: 'Financial intelligence',
  },
  {
    icon: Workflow,
    index: '03',
    title: 'Automation',
    description: 'Move repetitive work out of the way and keep your most important systems moving.',
    tag: 'Operations',
  },
  {
    icon: Code2,
    index: '04',
    title: 'Developer utilities',
    description: 'Small, sharp tools for building, shipping, and maintaining better software.',
    tag: 'For builders',
  },
  {
    icon: Gauge,
    index: '05',
    title: 'Monitoring',
    description: 'Know what is happening across your products before your users have to tell you.',
    tag: 'Observability',
  },
  {
    icon: Command,
    index: '06',
    title: 'Productivity',
    description: 'A considered collection of tools for making focused work feel lighter.',
    tag: 'Everyday tools',
  },
]

const principles = ['Useful by default', 'Quietly powerful', 'Built for momentum']

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080a0d] text-[#f4f7fb] selection:bg-cyan-300 selection:text-[#080a0d]">
      <nav className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#080a0d]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
          <a href="#top" className="flex items-center gap-3" aria-label="Raytech home">
            <span className="grid size-8 place-items-center border border-cyan-300/50 text-sm font-semibold text-cyan-300">R</span>
            <span className="text-sm font-semibold tracking-[0.24em]">RAYTECH</span>
          </a>
          <div className="hidden items-center gap-9 text-sm text-white/55 md:flex">
            <a className="transition-colors hover:text-white" href="#products">Products</a>
            <a className="transition-colors hover:text-white" href="#ai">AI</a>
            <a className="transition-colors hover:text-white" href="#labs">Labs</a>
            <a className="transition-colors hover:text-white" href="#about">About</a>
          </div>
          <div className="flex items-center gap-3">
            <a href="#status" className="hidden items-center gap-2 text-sm text-white/55 transition-colors hover:text-white sm:flex">
              <span className="size-1.5 rounded-full bg-cyan-300" /> Status
            </a>
            <a href="#products" className="hidden border border-white/15 px-4 py-2.5 text-sm font-medium transition-colors hover:border-cyan-300/50 hover:text-cyan-200 sm:block">Explore apps</a>
            <button className="grid size-10 place-items-center border border-white/10 text-white/75 md:hidden" aria-label="Open menu"><Menu /></button>
          </div>
        </div>
      </nav>

      <section id="top" className="relative mx-auto max-w-7xl px-6 pb-28 pt-28 lg:px-10 lg:pb-40 lg:pt-40">
        <div className="pointer-events-none absolute -right-44 -top-56 size-[38rem] rounded-full bg-cyan-400/[0.07] blur-[120px]" />
        <div className="relative max-w-4xl">
          <div className="mb-8 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.24em] text-cyan-300/90">
            <Sparkles className="size-4" /> Raytech ecosystem
          </div>
          <h1 className="max-w-4xl text-5xl font-medium leading-[1.02] tracking-[-0.055em] text-white sm:text-7xl lg:text-[6.7rem]">Technology that<br /><span className="text-white/45">works for you.</span></h1>
          <div className="mt-10 flex max-w-2xl flex-col justify-between gap-8 border-t border-white/10 pt-6 sm:flex-row sm:items-end">
            <p className="max-w-md text-lg leading-8 text-white/55">Raytech builds a focused ecosystem of digital products for thinking clearly, moving faster, and doing more with less.</p>
            <a href="#products" className="group flex shrink-0 items-center gap-2 text-sm font-medium text-white">Discover the ecosystem <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></a>
          </div>
        </div>
        <div className="mt-28 grid grid-cols-2 border-y border-white/10 sm:grid-cols-4">
          {['06', 'Product families', '01', 'Shared foundation'].map((item, i) => <div key={i} className="border-white/10 py-5 text-sm text-white/40 even:border-l even:pl-5 sm:py-7 sm:even:pl-8"><span className="mr-2 text-lg tracking-tight text-white">{item}</span>{i % 2 === 0 ? '' : ''}</div>)}
        </div>
      </section>

      <section id="products" className="border-t border-white/[0.07] bg-[#0d1117]">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div><p className="mb-5 text-xs uppercase tracking-[0.24em] text-cyan-300">The ecosystem</p><h2 className="max-w-xl text-4xl font-medium tracking-[-0.04em] sm:text-5xl">One direction.<br /><span className="text-white/40">Many useful tools.</span></h2></div>
            <p className="max-w-xs text-sm leading-6 text-white/45">Independent products, connected by a shared belief: technology should reduce friction, not add to it.</p>
          </div>
          <div className="grid border-l border-t border-white/10 md:grid-cols-2 lg:grid-cols-3">
            {products.map(({ icon: Icon, index, title, description, tag }) => <article key={title} className="group min-h-72 border-b border-r border-white/10 p-7 transition-colors hover:bg-white/[0.025] sm:p-9"><div className="mb-16 flex items-start justify-between"><Icon className="size-5 text-cyan-300" /><span className="font-mono text-xs text-white/25">{index}</span></div><p className="mb-3 text-xs uppercase tracking-[0.18em] text-white/35">{tag}</p><h3 className="mb-3 text-xl font-medium text-white">{title}</h3><p className="max-w-xs text-sm leading-6 text-white/45">{description}</p></article>)}
          </div>
        </div>
      </section>

      <section id="ai" className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-36">
        <div className="grid gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div><p className="mb-6 text-xs uppercase tracking-[0.24em] text-cyan-300">Built with intent</p><h2 className="max-w-3xl text-4xl font-medium leading-tight tracking-[-0.045em] sm:text-6xl">Less noise.<br /><span className="text-white/40">More signal.</span></h2><p className="mt-8 max-w-lg text-lg leading-8 text-white/50">We make software with a bias toward clarity. Every Raytech product is designed to be useful on day one, and better the longer you use it.</p></div>
          <div className="border border-white/10 bg-[#11161d] p-7 sm:p-10"><div className="mb-10 flex items-center justify-between border-b border-white/10 pb-5"><span className="font-mono text-xs text-white/35">RAYTECH / PRINCIPLES</span><Play className="size-4 text-cyan-300" /></div>{principles.map((principle, i) => <div key={principle} className="flex items-center gap-4 border-b border-white/[0.07] py-5 text-white/80 last:border-0"><span className="font-mono text-xs text-cyan-300/70">0{i + 1}</span><span>{principle}</span><Check className="ml-auto size-4 text-cyan-300" /></div>)}</div>
        </div>
      </section>

      <footer id="about" className="border-t border-white/10 bg-[#0d1117]">
        <div className="mx-auto flex max-w-7xl flex-col gap-12 px-6 py-16 lg:px-10"><div className="flex flex-col justify-between gap-8 md:flex-row"><div><div className="mb-5 flex items-center gap-3"><span className="grid size-8 place-items-center border border-cyan-300/50 text-sm font-semibold text-cyan-300">R</span><span className="text-sm font-semibold tracking-[0.24em]">RAYTECH</span></div><p className="max-w-xs text-sm leading-6 text-white/40">Technology, AI, and automation for a more capable everyday.</p></div><div className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/45"><a href="#products" className="hover:text-white">Products</a><a href="#ai" className="hover:text-white">AI</a><a href="#labs" className="hover:text-white">Labs</a><a href="#status" className="hover:text-white">System status</a></div></div><div id="status" className="flex items-center justify-between border-t border-white/10 pt-6 text-xs text-white/30"><span>© 2025 Raytech</span><span className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-cyan-300" /> All systems operational</span></div></div>
      </footer>
    </main>
  )
}
