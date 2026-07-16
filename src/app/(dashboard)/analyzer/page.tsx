'use client';

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useAppState } from '@/context/AppStateContext';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { 
  FileText, 
  Upload, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  Info,
  Scale,
  ShieldCheck,
  TrendingDown,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { safeLoanSample, moderateLoanSample, predatoryLoanSample } from '@/utils/mockData';

export default function AnalyzerPage() {
  const { 
    activeAnalysis, 
    analyzeLoanText, 
    clearAnalysis, 
    recommendations,
    t, 
    loading 
  } = useAppState();

  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [scanProgress, setScanProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(false);

  // Trigger confetti on good risk score
  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  // Run analysis function
  const handleAnalyze = async (rawText: string) => {
    if (!rawText.trim()) return;
    try {
      const result = await analyzeLoanText(rawText);
      if (result.category === 'SAFE') {
        triggerConfetti();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Drag and Drop simulation handler
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setFileName(file.name);
    setIsScanning(true);
    setScanProgress(0);

    // Simulate OCR progress
    let prog = 0;
    const interval = setInterval(() => {
      prog += 20;
      setScanProgress(prog);
      if (prog >= 100) {
        clearInterval(interval);
        setIsScanning(false);
        
        // Match filename hints to decide sample text
        const fLower = file.name.toLowerCase();
        let selectedText = safeLoanSample;
        if (fLower.includes('predatory') || fLower.includes('quick') || fLower.includes('instant')) {
          selectedText = predatoryLoanSample;
        } else if (fLower.includes('moderate') || fLower.includes('fintech')) {
          selectedText = moderateLoanSample;
        }
        
        setText(selectedText);
        handleAnalyze(selectedText);
      }
    }, 250);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg']
    },
    multiple: false,
    disabled: loading || isScanning
  });

  const loadSample = (sampleText: string, name: string) => {
    setFileName(name);
    setText(sampleText);
    handleAnalyze(sampleText);
  };

  const getRiskColor = (cat: string) => {
    if (cat === 'SAFE') return { text: 'text-emerald-500', border: 'border-emerald-500/20', bg: 'bg-emerald-500/10', fill: 'bg-emerald-500' };
    if (cat === 'MODERATE') return { text: 'text-amber-500', border: 'border-amber-500/20', bg: 'bg-amber-500/10', fill: 'bg-amber-500' };
    return { text: 'text-red-500', border: 'border-red-500/20', bg: 'bg-red-500/10', fill: 'bg-red-500' };
  };

  const rColor = activeAnalysis ? getRiskColor(activeAnalysis.category) : null;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
          {t('analyzer.title')}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-sans leading-relaxed">
          {t('analyzer.subtitle')}
        </p>
      </div>

      {!activeAnalysis ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload panel (Left 2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Dropzone OCR Panel */}
            <div 
              {...getRootProps()} 
              className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                isDragActive 
                  ? "border-blue-500 bg-blue-500/5" 
                  : "border-slate-350 hover:border-blue-400/50 dark:border-slate-800 dark:hover:border-slate-700/80 bg-white/40 dark:bg-slate-950/20"
              } ${isScanning || loading ? "pointer-events-none opacity-60" : ""}`}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center gap-4.5">
                <div className="p-4 rounded-full bg-blue-600/10 text-blue-500">
                  <Upload size={28} />
                </div>
                {isScanning ? (
                  <div className="w-full max-w-xs space-y-2">
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Simulating document scan...</span>
                    <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${scanProgress}%` }} />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">{t('analyzer.dropzoneTitle')}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t('analyzer.dropzoneSubtitle')}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Paste Text Area */}
            <Card className="border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40">
              <CardHeader>
                <CardTitle className="text-base">{t('analyzer.pasteText')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <textarea
                  className="w-full min-h-[160px] p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans text-xs leading-relaxed"
                  placeholder={t('analyzer.pastePlaceholder')}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  disabled={loading || isScanning}
                />
                <Button 
                  onClick={() => handleAnalyze(text)}
                  className="w-full"
                  loading={loading}
                  disabled={!text.trim() || isScanning}
                >
                  {t('analyzer.analyzeBtn')}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Sample Preset Panel (Right col) */}
          <div className="space-y-6">
            <Card className="border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Sparkles size={16} className="text-blue-500" />
                  {t('analyzer.trySample')}
                </CardTitle>
                <CardDescription>
                  Instantly load mock loan documents of varying risk levels to test the scoring engine.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <Button 
                  variant="outline"
                  onClick={() => loadSample(safeLoanSample, 'safe-bank-loan.pdf')}
                  className="w-full justify-start border-slate-200 dark:border-slate-800 text-left py-6 font-semibold"
                  disabled={loading || isScanning}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500"><CheckCircle2 size={16} /></div>
                    <div className="flex flex-col">
                      <span className="text-xs">{t('analyzer.safeSample')}</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">Typical bank loan (8.5% rate, no penalty)</span>
                    </div>
                  </div>
                </Button>

                <Button 
                  variant="outline"
                  onClick={() => loadSample(moderateLoanSample, 'fintech-contract.pdf')}
                  className="w-full justify-start border-slate-200 dark:border-slate-800 text-left py-6 font-semibold"
                  disabled={loading || isScanning}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500"><Info size={16} /></div>
                    <div className="flex flex-col">
                      <span className="text-xs">{t('analyzer.modSample')}</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">Online fintech (14.5% rate, arbitration)</span>
                    </div>
                  </div>
                </Button>

                <Button 
                  variant="outline"
                  onClick={() => loadSample(predatoryLoanSample, 'quick-credit-cash.pdf')}
                  className="w-full justify-start border-slate-200 dark:border-slate-800 text-left py-6 font-semibold"
                  disabled={loading || isScanning}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-red-500/10 text-red-500"><AlertTriangle size={16} /></div>
                    <div className="flex flex-col">
                      <span className="text-xs">{t('analyzer.predSample')}</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">Instant loan app (36% rate, key traps)</span>
                    </div>
                  </div>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        /* Analysis Results Page Display */
        <div className="space-y-6 animate-fade-in">
          
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4.5 rounded-2xl border border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950/20">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-600/10 text-blue-500"><FileText size={20} /></div>
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">{fileName || "Custom Loan Document"}</h3>
                <span className="text-[10px] text-slate-500 dark:text-slate-500 font-semibold uppercase tracking-wide">Analysis Complete</span>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={clearAnalysis} className="border-slate-200 dark:border-slate-800 text-slate-650 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-900">
              Analyze Another Document
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Risk Rating and Terms (Left 2 cols) */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Score card */}
              <Card className="border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40">
                <CardHeader>
                  <CardTitle className="text-base">{t('analyzer.riskScore')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
                      {activeAnalysis.score}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${rColor?.bg} ${rColor?.text} border ${rColor?.border}`}>
                      {activeAnalysis.category === 'SAFE' && t('analyzer.riskSafe')}
                      {activeAnalysis.category === 'MODERATE' && t('analyzer.riskModerate')}
                      {activeAnalysis.category === 'PREDATORY' && t('analyzer.riskPredatory')}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-2 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${rColor?.fill}`}
                      style={{ width: `${activeAnalysis.score}%` }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Extracted Parameters Grid */}
              <Card className="border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40">
                <CardHeader>
                  <CardTitle className="text-base">{t('analyzer.extractedTerms')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4.5">
                    {[
                      { label: t('analyzer.principal'), value: `₹${activeAnalysis.extractedData.principal.toLocaleString()}` },
                      { label: t('analyzer.interestRate'), value: `${activeAnalysis.extractedData.interestRate}%` },
                      { label: t('analyzer.duration'), value: `${activeAnalysis.extractedData.tenureMonths} Months` },
                      { label: t('analyzer.monthlyPayment'), value: `₹${activeAnalysis.extractedData.emi.toLocaleString()}/mo` },
                      { label: t('analyzer.prepayment'), value: activeAnalysis.extractedData.prepaymentCharge },
                      { label: t('analyzer.lateFees'), value: activeAnalysis.extractedData.lateFee }
                    ].map((item, idx) => (
                      <div key={idx} className="p-4 rounded-xl border border-slate-100 dark:border-slate-900/30 bg-slate-50/50 dark:bg-slate-900/10">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mb-1 font-sans">{item.label}</span>
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Warning details and Clauses */}
              <Card className="border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40">
                <CardHeader>
                  <CardTitle className="text-base">{t('analyzer.flaggedClauses')}</CardTitle>
                </CardHeader>
                <CardContent>
                  {activeAnalysis.flaggedClauses.length === 0 ? (
                    <div className="p-8 text-center flex flex-col items-center justify-center gap-3">
                      <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-500"><CheckCircle2 size={24} /></div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Risk Clauses Found</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">The legal parameters in this contract appear transparent and regulatory-compliant.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {activeAnalysis.flaggedClauses.map((clause, idx) => (
                        <div 
                          key={idx} 
                          className={`p-4.5 rounded-xl border flex flex-col gap-2 ${
                            clause.severity === 'high' 
                              ? 'border-red-500/20 bg-red-500/5' 
                              : 'border-amber-500/20 bg-amber-500/5'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <AlertTriangle size={15} className={clause.severity === 'high' ? 'text-red-500' : 'text-amber-500'} />
                            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">{clause.name}</span>
                            <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                              clause.severity === 'high' ? 'bg-red-500/15 text-red-500' : 'bg-amber-500/15 text-amber-500'
                            }`}>
                              {clause.severity} severity
                            </span>
                          </div>
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 font-sans italic bg-white/40 dark:bg-slate-950/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-900/30">
                            {clause.text}
                          </p>
                          <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-sans">
                            {clause.explanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

            </div>

            {/* Recommendations & Explainability Panel (Right col) */}
            <div className="space-y-6">
              
              {/* Recommendations */}
              <Card className="border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40">
                <CardHeader>
                  <CardTitle className="text-base">FinGuard Recommendations</CardTitle>
                  <CardDescription>Actionable strategies based on contract terms & your profile</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3.5">
                  {recommendations.map((rec) => (
                    <div 
                      key={rec.id} 
                      className={`p-4 rounded-xl border flex gap-3 ${
                        rec.type === 'warning' 
                          ? 'border-red-500/20 bg-red-500/5 text-red-550 dark:text-red-400' 
                          : rec.type === 'action'
                            ? 'border-blue-500/20 bg-blue-500/5 text-blue-550 dark:text-blue-400'
                            : 'border-emerald-500/20 bg-emerald-500/5 text-emerald-550 dark:text-emerald-400'
                      }`}
                    >
                      <div className="shrink-0 mt-0.5">
                        {rec.type === 'warning' && <AlertTriangle size={15} />}
                        {rec.type === 'action' && <Info size={15} />}
                        {rec.type === 'success' && <CheckCircle2 size={15} />}
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{rec.title}</span>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">{rec.description}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Explainability panel */}
              <Card className="border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Scale size={16} className="text-blue-500" />
                    {t('analyzer.explainTitle')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 font-sans text-xs">
                  
                  {/* Detailed breakout bar matrix */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">{t('analyzer.riskBreakdown')}</span>
                    
                    {[
                      { label: t('analyzer.rateWeight'), score: activeAnalysis.breakdown.rateRisk },
                      { label: t('analyzer.prepayWeight'), score: activeAnalysis.breakdown.prepayRisk },
                      { label: t('analyzer.legalWeight'), score: activeAnalysis.breakdown.legalRisk },
                      { label: t('analyzer.dtiWeight'), score: activeAnalysis.breakdown.dtiRisk },
                    ].map((item, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-medium text-slate-650 dark:text-slate-400">
                          <span>{item.label}</span>
                          <span>{item.score} pts</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              item.score > 25 ? 'bg-red-500' : item.score > 10 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(100, item.score * 2)}%` }} // multiply *2 to feel visual scale
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Summary bullets */}
                  <div className="border-t border-slate-100 dark:border-slate-900/50 pt-4 space-y-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mb-1">Trace Audit Log</span>
                    <ul className="space-y-2 text-slate-500 dark:text-slate-450 text-[11px] list-disc pl-4 leading-relaxed">
                      {activeAnalysis.explainability.map((log, idx) => (
                        <li key={idx}>{log}</li>
                      ))}
                    </ul>
                  </div>

                </CardContent>
              </Card>

            </div>

          </div>
        </div>
      )}
    </div>
  );
}
