'use client';

import Link from 'next/link';
import {
  ArrowRight,
  AudioLines,
  Camera,
  FileText,
  Flower2,
  Heart,
  Image as ImageIcon,
  Leaf,
  ScanText,
  ShieldCheck,
  Sparkles,
  Video,
} from 'lucide-react';

const TOOLS = [
  {
    title: 'Text & documents',
    description: 'Paste a passage from an essay, script, or document for an AI writing screen.',
    label: 'Paste text',
    icon: ScanText,
    color: 'rose',
    href: '/analyze?section=text-analysis',
  },
  {
    title: 'Images',
    description: 'Upload a photo and review signals associated with face manipulation.',
    label: 'Choose an image',
    icon: ImageIcon,
    color: 'lilac',
    href: '/analyze?section=media-upload',
  },
  {
    title: 'Videos',
    description: 'Check a clip for possible visual and frame by frame irregularities.',
    label: 'Choose a video',
    icon: Video,
    color: 'peach',
    href: '/analyze?section=media-upload',
  },
  {
    title: 'Audio',
    description: 'Review voice and sound signals in an audio file.',
    label: 'Choose audio',
    icon: AudioLines,
    color: 'mint',
    href: '/analyze?section=media-upload',
  },
];

function BloomMark({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" fill="none" className={className}>
      <ellipse cx="50" cy="23" rx="12" ry="20" fill="#F3A9BC" />
      <ellipse cx="50" cy="77" rx="12" ry="20" fill="#E9A4B8" />
      <ellipse cx="23" cy="50" rx="20" ry="12" fill="#F7C5B4" />
      <ellipse cx="77" cy="50" rx="20" ry="12" fill="#D9B8EF" />
      <ellipse cx="31" cy="31" rx="12" ry="19" transform="rotate(-45 31 31)" fill="#F5B5C3" />
      <ellipse cx="69" cy="31" rx="12" ry="19" transform="rotate(45 69 31)" fill="#E8B5DE" />
      <ellipse cx="31" cy="69" rx="12" ry="19" transform="rotate(45 31 69)" fill="#F6CDB7" />
      <ellipse cx="69" cy="69" rx="12" ry="19" transform="rotate(-45 69 69)" fill="#C8D9B8" />
      <circle cx="50" cy="50" r="13" fill="#F7D875" />
      <circle cx="46" cy="46" r="2" fill="#FFF8E8" />
    </svg>
  );
}

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden" data-testid="landing-page">
      <header className="garden-nav sticky top-0 z-50">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="Argus Core home">
            <span className="brand-flower"><Flower2 className="h-5 w-5" strokeWidth={1.8} /></span>
            <span className="text-[15px] font-bold tracking-tight text-[#44384f]">Argus <span className="font-medium text-[#9a849f]">Core</span></span>
          </Link>
          <nav className="flex items-center gap-5 sm:gap-8">
            <Link href="/analyze?section=media-upload" className="hidden text-sm font-medium text-[#746b7b] transition hover:text-[#a94f78] sm:inline">Explore tools</Link>
            <Link href="/analyze" className="garden-button garden-button-small">Let’s begin <ArrowRight className="h-4 w-4" /></Link>
          </nav>
        </div>
      </header>

      <section className="garden-hero relative px-5 pb-20 pt-14 sm:px-8 sm:pb-28 sm:pt-20">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-8">
          <div className="max-w-2xl">
            <div className="garden-pill mb-6"><Sparkles className="h-3.5 w-3.5" /> A thoughtful little media checker</div>
            <h1 className="garden-heading mb-6">Curious about<br className="hidden sm:block" /> what you’re seeing?</h1>
            <p className="mb-8 max-w-xl text-base leading-7 text-[#766d7d] sm:text-lg">
              Explore signals in writing, photos, videos, and audio, all in one calm, easy to use place.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/analyze" className="garden-button"><Heart className="h-4 w-4 fill-current" /> Start exploring <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/analyze?section=media-upload" className="garden-button garden-button-quiet"><Leaf className="h-4 w-4" /> Browse the tools</Link>
            </div>
            <div className="mt-7 flex items-center gap-2 text-xs font-medium text-[#8a7f8e]">
              <ShieldCheck className="h-4 w-4 text-[#83a88b]" /> Results are helpful signals, not proof.
            </div>
          </div>

          <div className="hero-art-wrap" aria-label="A cheerful flower illustration">
            <div className="hero-art-card">
              <div className="art-sun" />
              <div className="art-cloud cloud-one" /><div className="art-cloud cloud-two" />
              <BloomMark className="hero-bloom bloom-large" />
              <BloomMark className="hero-bloom bloom-small" />
              <div className="art-stem stem-one" /><div className="art-stem stem-two" />
              <div className="art-leaf leaf-one"><Leaf /></div><div className="art-leaf leaf-two"><Leaf /></div>
              <div className="art-ground" />
              <div className="art-note"><Camera className="h-4 w-4" /><span>Look a little closer</span><Sparkles className="h-4 w-4 text-[#d7a54e]" /></div>
            </div>
            <div className="floating-sparkle sparkle-one">✦</div><div className="floating-sparkle sparkle-two">✿</div>
          </div>
        </div>
      </section>

      <section id="tools" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
        <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="section-kicker"><Flower2 className="h-4 w-4" /> Pick your starting point</div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#45394f] sm:text-4xl">What would you like to check?</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[#807785]">Choose a tool below. You can come back and explore another one whenever you like.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link key={tool.title} href={tool.href} className={`tool-card tool-${tool.color}`}>
                <div className="tool-card-top"><span className="tool-icon"><Icon className="h-5 w-5" strokeWidth={1.8} /></span><ArrowRight className="h-4 w-4 tool-arrow" /></div>
                <h3 className="mt-6 text-lg font-bold text-[#4b4054]">{tool.title}</h3>
                <p className="mt-2 min-h-[68px] text-sm leading-6 text-[#807785]">{tool.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#a65379]">{tool.label}<ArrowRight className="h-3.5 w-3.5" /></span>
              </Link>
            );
          })}
        </div>
        <p className="mt-5 text-center text-xs leading-5 text-[#948b98]">For a document, paste a passage into the text tool. The app does not upload document files directly.</p>
      </section>

      <section className="mx-5 mb-16 rounded-[30px] bg-[#f2eaf6] px-6 py-10 sm:mx-8 sm:px-10 lg:mx-auto lg:max-w-7xl lg:py-12">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4"><span className="rounded-2xl bg-white/80 p-3 text-[#aa6d98]"><Flower2 className="h-6 w-6" /></span><div><h2 className="text-xl font-bold text-[#4b4054]">A note about the results</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#766d7d]">AI detectors can be mistaken. Use each result as a prompt to review the content, not as a final judgment about who made it.</p></div></div>
          <Link href="/analyze" className="garden-button garden-button-small shrink-0">Open the analyzer <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      <footer className="garden-footer"><div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-[#897f8c] sm:flex-row sm:px-8"><Link href="/" className="flex items-center gap-2 font-bold text-[#55485d]"><Flower2 className="h-4 w-4 text-[#c77999]" /> Argus Core</Link><span>A gentle interface for experimental media screening</span></div></footer>
    </main>
  );
}

