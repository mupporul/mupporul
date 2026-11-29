import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import { QuizDataStats } from './types';
import { parseQuestionsWithAnswers } from './txtQuizParser';

interface TxtFileManagerModalProps {
  isOpen: boolean;
  questionsText: string;
  answersText: string;
  stats: QuizDataStats;
  onClose: () => void;
  onApplyCustomTxt: (newQuestionsTxt: string, newAnswersTxt: string, label: string) => void;
  onRestoreServerTxt: () => Promise<void>;
}

export const TxtFileManagerModal: React.FC<TxtFileManagerModalProps> = ({
  isOpen,
  questionsText,
  answersText,
  stats,
  onClose,
  onApplyCustomTxt,
  onRestoreServerTxt,
}) => {
  const [draftQuestions, setDraftQuestions] = useState(questionsText);
  const [draftAnswers, setDraftAnswers] = useState(answersText);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  if (!isOpen) return null;

  const preview = parseQuestionsWithAnswers(draftQuestions, draftAnswers);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    target: 'questions' | 'answers'
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    if (target === 'questions') {
      setDraftQuestions(content);
      setStatusMessage(`"${file.name}" வினா உரைக் கோப்பு ஏற்றப்பட்டது.`);
    } else {
      setDraftAnswers(content);
      setStatusMessage(`"${file.name}" விடை உரைக் கோப்பு ஏற்றப்பட்டது.`);
    }
    event.target.value = '';
  };

  const handleDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleApply = () => {
    if (preview.questions.length === 0) {
      setStatusMessage(
        'சரியான வினா வடிவம் கண்டறியப்படவில்லை. [QUESTION] அல்லது "1. கேள்வி..." வடிவத்தைப் பயன்படுத்தவும்.'
      );
      return;
    }
    onApplyCustomTxt(draftQuestions, draftAnswers, 'பயனர் .txt கோப்பு');
    onClose();
  };

  const handleRestore = async () => {
    setIsRestoring(true);
    try {
      await onRestoreServerTxt();
      setStatusMessage('இயல்புநிலை questions.txt & answers.txt மீட்டமைக்கப்பட்டது.');
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#2b304c] bg-[#0d0f18] shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-[#1f2233] px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="h-5 w-5 text-[#f5a623] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white truncate font-tamil">
                .txt உரைக் கோப்பு வினா–விடை மேலாளர்
              </h2>
              <p className="text-xs text-gray-400 tabular-nums font-tamil">
                தற்போதைய நிலை: {stats.sourceLabel} · {preview.questions.length} வினாக்கள் ·{' '}
                {preview.matchedAnswers} விடைகள் பொருந்தியது
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-gray-400 hover:bg-[#1b1f33] hover:text-white cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          <div className="rounded-2xl border border-[#272b44] bg-[#141624] p-3.5 text-xs text-gray-300 font-tamil leading-relaxed space-y-1">
            <p>
              <strong className="text-[#f5a623]">எப்படி செயல்படுகிறது:</strong> MJQuiz தொடங்கும் போதே{' '}
              <code className="text-cyan-300">questions.txt</code> மற்றும்{' '}
              <code className="text-cyan-300">answers.txt</code> கோப்புகளைப் படித்து வினாக்களை உருவாக்குகிறது.
            </p>
            <p className="text-gray-400">
              நீங்கள் புதிய <code>.txt</code> விடைக் கோப்பை (எ.கா: <code>ch1_q1 = ஆ</code> அல்லது{' '}
              <code>1-அ | 2-ஆ | 3-இ</code>) பதிவேற்றினால் உடனடியாக வினாக்கள் புதுப்பிக்கப்படும்.
            </p>
          </div>

          {statusMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-2.5 text-xs text-emerald-200 font-tamil">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{statusMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-amber-300 font-tamil">
                  1. வினாக்கள் உரை (questions.txt)
                </label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#2e3146] bg-[#181a27] px-2.5 py-1 text-[11px] font-semibold text-gray-200 hover:border-[#f5a623]">
                    <Upload className="h-3 w-3 text-[#f5a623]" />
                    <span>பதிவேற்று</span>
                    <input
                      type="file"
                      accept=".txt,text/plain"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'questions')}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleDownload('questions.txt', draftQuestions)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#2e3146] bg-[#181a27] px-2.5 py-1 text-[11px] font-semibold text-gray-200 hover:border-cyan-400"
                  >
                    <Download className="h-3 w-3 text-cyan-400" />
                    <span>சேமி</span>
                  </button>
                </div>
              </div>
              <textarea
                value={draftQuestions}
                onChange={(e) => setDraftQuestions(e.target.value)}
                rows={12}
                spellCheck={false}
                className="w-full rounded-2xl border border-[#272b44] bg-[#090b12] p-3 font-mono text-xs text-gray-200 focus:border-[#f5a623] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-cyan-300 font-tamil">
                  2. விடைக்குறிப்பு உரை (answers.txt)
                </label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#2e3146] bg-[#181a27] px-2.5 py-1 text-[11px] font-semibold text-gray-200 hover:border-cyan-400">
                    <Upload className="h-3 w-3 text-cyan-400" />
                    <span>பதிவேற்று</span>
                    <input
                      type="file"
                      accept=".txt,text/plain"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'answers')}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleDownload('answers.txt', draftAnswers)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#2e3146] bg-[#181a27] px-2.5 py-1 text-[11px] font-semibold text-gray-200 hover:border-cyan-400"
                  >
                    <Download className="h-3 w-3 text-cyan-400" />
                    <span>சேமி</span>
                  </button>
                </div>
              </div>
              <textarea
                value={draftAnswers}
                onChange={(e) => setDraftAnswers(e.target.value)}
                rows={12}
                spellCheck={false}
                className="w-full rounded-2xl border border-[#272b44] bg-[#090b12] p-3 font-mono text-xs text-gray-200 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1f2233] px-5 py-3.5 bg-[#0b0d15]">
          <button
            type="button"
            onClick={handleRestore}
            disabled={isRestoring}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2e3146] bg-[#181a27] px-4 py-2 text-xs font-semibold text-gray-200 hover:border-[#f5a623] cursor-pointer disabled:opacity-50 font-tamil"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRestoring ? 'animate-spin' : ''}`} />
            <span>இயல்புநிலை .txt மீட்டமை</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#2e3146] px-4 py-2 text-xs font-semibold text-gray-300 hover:text-white cursor-pointer font-tamil"
            >
              மூடு
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="inline-flex items-center gap-2 rounded-full bg-[#f5a623] hover:bg-[#e69818] px-5 py-2 text-xs font-extrabold text-black shadow-md cursor-pointer font-tamil"
            >
              <span>வினாக்களை உருவாக்கு ({preview.questions.length})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
