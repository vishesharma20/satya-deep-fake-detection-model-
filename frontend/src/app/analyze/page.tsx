'use client';

import { useCallback, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, AudioLines, FileText, Flower2, Image as ImageIcon, ShieldCheck, Sparkles, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UploadZone } from '@/components/upload/UploadZone';
import { AnalysisForm } from '@/components/analysis/AnalysisForm';
import { TextAnalysisPanel } from '@/components/analysis/TextAnalysisPanel';
import { useUploadStore } from '@/store/uploadStore';

const GUIDE_CARDS = [
  { icon: ImageIcon, title: 'Images', detail: 'JPG, PNG, WebP', tone: 'guide-rose' },
  { icon: Video, title: 'Videos', detail: 'MP4, WebM, MOV', tone: 'guide-lilac' },
  { icon: AudioLines, title: 'Audio', detail: 'MP3, WAV, FLAC', tone: 'guide-peach' },
];

export default function AnalyzePage() {
  const { file, setFile } = useUploadStore();

  const handleSubmitSuccess = useCallback((analysisId: string) => {
    window.location.href = `/analysis/${analysisId}`;
  }, []);

  const handleSubmitError = useCallback((error: Error) => {
    console.error('Submission failed:', error);
  }, []);

  const handleFileSelect = useCallback((selectedFile: File) => {
    setFile(selectedFile);
  }, [setFile]);

  useEffect(() => {
    const section = new URLSearchParams(window.location.search).get('section');
    if (section === 'text-analysis' || section === 'media-upload') {
      window.requestAnimationFrame(() => {
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col" data-testid="analyze-page">
      <header className="garden-nav sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 flex h-[72px] items-center justify-between">
          <Link href="/" className="garden-back"><ArrowLeft className="h-4 w-4" /> Back home</Link>
          <Link href="/" className="flex items-center gap-2.5"><span className="brand-flower"><Flower2 className="h-5 w-5" /></span><span className="text-sm font-bold text-[#44384f]">Argus <span className="font-medium text-[#9a849f]">Core</span></span></Link>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-14">
          <div className="mx-auto mb-9 max-w-2xl text-center">
            <div className="garden-pill mb-4"><Sparkles className="h-3.5 w-3.5" /> Your little analysis nook</div>
            <h1 className="text-4xl font-bold tracking-tight text-[#45394f] sm:text-5xl">What shall we look at?</h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#766d7d] sm:text-base">Paste writing or a passage from a document, or upload a photo, video, or audio clip. Your results are screening signals for review.</p>
          </div>

          <section id="text-analysis" className="scroll-mt-24 rounded-[28px] border border-[#f0d8e3] bg-white/90 p-3 shadow-[0_12px_40px_-28px_rgba(128,78,111,.28)] sm:p-5">
            <div className="mb-3 flex items-center gap-3 px-2 pt-2"><span className="tool-icon tool-icon-rose"><FileText className="h-5 w-5" /></span><div><h2 className="font-bold text-[#4b4054]">Text & document passages</h2><p className="text-xs text-[#877d8d]">Paste the words you want to screen</p></div></div>
            <TextAnalysisPanel />
          </section>

          <section id="media-upload" className="mt-7 scroll-mt-24 rounded-[28px] border border-[#e7dff0] bg-white/90 shadow-[0_12px_40px_-28px_rgba(98,78,128,.25)]">
            <div className="border-b border-[#eee7f0] px-5 py-5 sm:px-7">
              <div className="flex items-center gap-3"><span className="tool-icon tool-icon-lilac"><Flower2 className="h-5 w-5" /></span><div><h2 className="font-bold text-[#4b4054]">Photos, videos & audio</h2><p className="text-xs text-[#877d8d]">Pick a media file to get started</p></div></div>
              <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
                {GUIDE_CARDS.map(({ icon: Icon, title, detail, tone }) => <div key={title} className={`media-type-chip ${tone}`}><Icon className="h-4 w-4" /><span className="font-semibold">{title}</span><span className="hidden text-[11px] opacity-75 sm:inline">{detail}</span></div>)}
              </div>
            </div>
            <div className="p-4 sm:p-7">
              <UploadZone
                onFileSelect={handleFileSelect}
                className="border-2 border-dashed border-[#e7d1df] hover:border-[#cf94b1] transition-all duration-300 rounded-[22px] bg-[#fffafd]"
              />
              {file && (
                <div className="mt-6 border-t border-[#eee7f0] pt-6 animate-fade-in-up">
                  <AnalysisForm onSubmitSuccess={handleSubmitSuccess} onSubmitError={handleSubmitError} />
                </div>
              )}
            </div>
          </section>

          <div className="mt-6 flex items-start gap-3 rounded-2xl bg-[#f3f0f7] p-4 text-xs leading-5 text-[#746b7b]"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#83a88b]" /><p>Results can be wrong, especially for short or unusual samples. Treat them as a reason to review, not as proof that something is authentic or AI made.</p></div>
        </div>
      </main>

      <footer className="garden-footer"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6 text-xs text-[#897f8c] sm:px-8"><span className="flex items-center gap-2 font-semibold text-[#55485d]"><Flower2 className="h-4 w-4 text-[#c77999]" /> Argus Core</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#91bd98]" /> Local demo</span></div></footer>
    </div>
  );
}

