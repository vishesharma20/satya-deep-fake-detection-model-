'use client';

import { FormEvent, useState } from 'react';
import { AlertCircle, FileText, Loader2, ScanText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { analysisApi, type TextAnalysisResponse } from '@/services/analysisApi';

const MIN_LENGTH = 80;
// This detector has not been validated on the target script/tutorial domain.
const UNCERTAIN_SCORE_CUTOFF = 0.7;
const TEXT_VERDICT_VALIDATED_FOR_DOMAIN = false;

function ScoreBar({ label, score, color }: { label: string; score: number; color: string }) {
  const percentage = Math.round(score * 100);

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{percentage}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-border">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}

export function TextAnalysisPanel() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<TextAnalysisResponse | null>(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const trimmedLength = text.trim().length;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (trimmedLength < MIN_LENGTH || isSubmitting) return;

    setIsSubmitting(true);
    setError('');
    setResult(null);
    try {
      setResult(await analysisApi.analyzeText(text.trim()));
    } catch (cause) {
      const response = cause && typeof cause === 'object' && 'response' in cause
        ? (cause as { response?: { data?: { detail?: unknown } } }).response
        : undefined;
      const detail = response?.data?.detail;
      const message = typeof detail === 'string'
        ? detail
        : cause instanceof Error
          ? cause.message
          : 'Text analysis could not be completed.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const isAi = result?.verdict === 'ai_generated';
  const isUncertain = result !== null && (
    !TEXT_VERDICT_VALIDATED_FOR_DOMAIN || result.confidence < UNCERTAIN_SCORE_CUTOFF
  );
  const modelDirection = isAi ? 'AI leaning' : 'human leaning';
  const resultLabel = isUncertain
    ? `Inconclusive. Experimental ${modelDirection} signal`
    : isAi
      ? 'Likely AI written'
      : 'Likely human written';

  return (
    <Card className="border-primary/20" data-testid="text-analysis-panel">
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="rounded-md bg-primary/10 p-2 text-primary">
            <ScanText className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <div>
            <CardTitle className="text-lg">Check a text sample</CardTitle>
            <CardDescription className="mt-1">
              Screen English writing for patterns associated with AI generated text.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label htmlFor="text-to-analyze" className="text-sm font-medium">Text to analyze</label>
          <textarea
            id="text-to-analyze"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setResult(null);
              setError('');
            }}
            rows={7}
            maxLength={20_000}
            placeholder="Paste at least 80 characters of text here…"
            className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm leading-6 outline-none transition focus-visible:ring-1 focus-visible:ring-ring"
            aria-describedby="text-analysis-help"
            data-testid="text-analysis-input"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p id="text-analysis-help" className="text-xs text-muted-foreground">
              {trimmedLength}/20,000 characters · at least {MIN_LENGTH} required. The full text is read in overlapping windows of up to 512 tokens. Raw model scores are not calibrated probabilities; this quick screen is not saved to history.
            </p>
            <Button type="submit" disabled={trimmedLength < MIN_LENGTH || isSubmitting} data-testid="text-analysis-submit">
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}
              {isSubmitting ? 'Analyzing…' : 'Analyze text'}
            </Button>
          </div>
        </form>

        {error && (
          <div role="alert" className="mt-5 flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <section aria-live="polite" className="mt-6 space-y-5 rounded-lg border border-border/70 bg-background/40 p-4" data-testid="text-analysis-result">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Screening result</p>
                <h3 className={`mt-1 text-xl font-semibold ${isUncertain ? 'text-amber-700' : isAi ? 'text-rose-700' : 'text-emerald-700'}`}>
                  {resultLabel}
                </h3>
              </div>
              <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                {Math.round(result.confidence * 100)}% strongest raw score · not calibrated
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              The model leaned {isAi ? 'AI' : 'human'} on this sample. This is an experimental signal, not a reliable authorship verdict.
            </p>
            <div className="space-y-4">
              <ScoreBar label="Raw AI class score" score={result.ai_probability} color="bg-rose-400" />
              <ScoreBar label="Raw human class score" score={result.human_probability} color="bg-emerald-400" />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">{result.disclaimer}</p>
            <details className="rounded-md border border-border/70 bg-background/60 p-3 text-sm">
              <summary className="cursor-pointer font-medium text-foreground">Expand analysis</summary>
              <div className="mt-3 space-y-3 text-xs leading-relaxed text-muted-foreground">
                <p>
                  <span className="font-medium text-foreground">What the score says:</span>{' '}
                  The model assigned {Math.round(result.ai_probability * 100)}% to its AI class and{' '}
                  {Math.round(result.human_probability * 100)}% to its human class. These are raw model outputs,
                  not calibrated probabilities. A high score can still be wrong.
                </p>
                <p>
                  <span className="font-medium text-foreground">How much text was checked:</span>{' '}
                  {trimmedLength.toLocaleString()} characters, {result.tokens_analyzed.toLocaleString()} tokens,
                  across {result.chunks_analyzed} window{result.chunks_analyzed === 1 ? '' : 's'}. Short samples
                  give the model less context.
                </p>
                <p>
                  <span className="font-medium text-foreground">Why it can be wrong:</span>{' '}
                  On this project’s 20 sample scripts and tutorials pilot, it scored 55% accuracy and missed 6
                  of 10 AI samples. The model was trained on a different text collection, and this pilot is too
                  small to establish dependable accuracy.
                </p>
                <p>
                  <span className="font-medium text-foreground">What the model cannot explain:</span>{' '}
                  It does not identify specific words or sentences as evidence. The score alone cannot tell us
                  why a passage was written by AI or a person. If a known AI sample receives a human leaning
                  score, that is a false negative. This detector can make that error.
                </p>
                <p>Detector model: {result.model}</p>
              </div>
            </details>
          </section>
        )}
      </CardContent>
    </Card>
  );
}

