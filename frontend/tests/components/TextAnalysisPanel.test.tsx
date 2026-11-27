import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../utils/test-utils';
import { TextAnalysisPanel } from '@/components/analysis/TextAnalysisPanel';
import { analysisApi } from '@/services/analysisApi';

describe('TextAnalysisPanel', () => {
  it('submits a long enough sample and shows both model scores', async () => {
    vi.spyOn(analysisApi, 'analyzeText').mockResolvedValue({
      analysis_id: 'test-analysis',
      status: 'completed',
      modality: 'text',
      ai_probability: 0.82,
      human_probability: 0.18,
      confidence: 0.82,
      chunks_analyzed: 1,
      tokens_analyzed: 18,
      verdict: 'ai_generated',
      model: 'ahm1129/roberta-hc3-detector',
      disclaimer: 'Screening signal only.',
    });

    renderWithProviders(<TextAnalysisPanel />);
    fireEvent.change(screen.getByLabelText('Text to analyze'), {
      target: { value: 'A realistic example paragraph with more than eighty characters for a text detector to analyze.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Analyze text' }));

    expect(await screen.findByText('AI-leaning model signal')).toBeInTheDocument();
    expect(screen.getByText('82%')).toBeInTheDocument();
    expect(screen.getByText('18%')).toBeInTheDocument();
    await waitFor(() => expect(analysisApi.analyzeText).toHaveBeenCalledOnce());
  });
});
