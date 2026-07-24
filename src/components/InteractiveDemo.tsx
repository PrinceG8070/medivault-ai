'use client';

import React, { useState } from 'react';
import { ArrowRight, Sparkles, AlertTriangle, CheckCircle2, FileText, Bot, RefreshCw } from 'lucide-react';

export default function InteractiveDemo() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'flagged'>('all');

  const handleSimulate = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
    }, 800);
  };

  return (
    <div className="w-full rounded-3xl border border-gray-200 bg-white/90 p-4 sm:p-6 shadow-2xl backdrop-blur-xl">
      {/* Top Banner Control */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-3 w-3 rounded-full bg-rose-400"></div>
          <div className="flex h-3 w-3 rounded-full bg-amber-400"></div>
          <div className="flex h-3 w-3 rounded-full bg-emerald-400"></div>
          <span className="ml-2 text-xs font-mono text-gray-500 font-bold">Interactive Transformation Demo</span>
        </div>

        <button
          onClick={handleSimulate}
          disabled={isProcessing}
          className="flex items-center gap-2 rounded-xl bg-indigo-50 border border-indigo-200 px-3.5 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 active:scale-95 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
          {isProcessing ? 'AI Extracting Parameters...' : 'Re-Run Live AI Transformation'}
        </button>
      </div>

      {/* Split Screen Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Side: Raw Lab Report */}
        <div className="lg:col-span-5 flex flex-col rounded-2xl border border-gray-200 bg-gray-900 p-4 text-white">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-300">
              <FileText className="h-4 w-4 text-slate-400" />
              <span>Raw Lab Report (PDF / Image)</span>
            </div>
            <span className="rounded bg-gray-800 px-2 py-0.5 text-[10px] font-mono text-gray-400">QUEST_LAB_88.pdf</span>
          </div>

          <div className="mt-3 flex-1 font-mono text-[11px] leading-relaxed text-gray-400 space-y-2 select-none overflow-y-auto max-h-[340px] pr-1">
            <div className="text-gray-500 font-bold">========================================</div>
            <div className="text-gray-200">METABOLIC & LIPID PANEL -- REF #994821</div>
            <div>COLLECTION DATE: 2026-07-20 | REQ MD: DR. H. VANCE</div>
            <div className="text-gray-500">========================================</div>
            <div className="p-2 rounded bg-gray-950 border border-gray-800">
              <p className="text-white">GLUCOSE, FASTING: 118 mg/dL (REF: 70-99) H</p>
              <p className="text-gray-500">METHOD: HEXOKINASE ENZYMATIC</p>
            </div>
            <div className="p-2 rounded bg-gray-950 border border-gray-800">
              <p className="text-white">HEMOGLOBIN A1C: 5.6 % (REF: &lt; 5.7)</p>
              <p className="text-gray-500">ESTIMATED AVG GLUCOSE: 114 mg/dL</p>
            </div>
            <div className="p-2 rounded bg-gray-950 border border-gray-800">
              <p className="text-white">CHOLESTEROL, LDL CALC: 142 mg/dL (REF: &lt; 100) H</p>
              <p className="text-gray-500">CHOLESTEROL, HDL: 58 mg/dL (REF: &gt; 40)</p>
            </div>
          </div>
        </div>

        {/* Center Divider Arrow */}
        <div className="hidden lg:col-span-1 lg:flex flex-col items-center justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-indigo-200 bg-indigo-50 text-indigo-600 shadow-md">
            <ArrowRight className="h-6 w-6" />
          </div>
        </div>

        {/* Right Side: MediVault AI Simplified Insight Card */}
        <div className="lg:col-span-6 flex flex-col rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-indigo-100 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600 animate-pulse" />
              <span className="text-xs font-extrabold text-gray-900">MediVault AI Patient Insights</span>
            </div>
            <div className="flex gap-1 rounded-xl bg-white p-1 border border-gray-200 shadow-sm">
              <button
                onClick={() => setActiveTab('all')}
                className={`rounded-lg px-2.5 py-0.5 text-[11px] font-bold transition ${
                  activeTab === 'all' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                All (4)
              </button>
              <button
                onClick={() => setActiveTab('flagged')}
                className={`rounded-lg px-2.5 py-0.5 text-[11px] font-bold transition ${
                  activeTab === 'flagged' ? 'bg-rose-600 text-white' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Attention (2)
              </button>
            </div>
          </div>

          {/* AI Executive Summary Box (Lime accent) */}
          <div className="mt-3 hero-lime-card rounded-2xl p-3.5 text-xs">
            <div className="flex items-center gap-2 font-bold text-gray-950 mb-1">
              <Bot className="h-4 w-4" />
              <span>AI Executive Summary</span>
            </div>
            <p className="text-gray-900 leading-relaxed text-[11.5px] font-medium">
              "Your liver, kidney, and HbA1c levels are in great shape. However, your fasting glucose (118 mg/dL) and LDL cholesterol (142 mg/dL) require attention through diet adjustments and doctor review."
            </p>
          </div>

          {/* Parameter Cards List */}
          <div className="mt-3 space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {/* Fasting Glucose Card */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3 transition hover:shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span className="text-xs font-extrabold text-gray-900">Fasting Blood Glucose</span>
                </div>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900 border border-amber-200">
                  118 mg/dL (High)
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-gray-700 font-medium">
                <strong className="text-amber-900">Plain English:</strong> Slightly above normal range (70-99 mg/dL). Suggests prediabetes tendency; easily managed with dietary tweaks.
              </p>
            </div>

            {/* LDL Cholesterol Card */}
            <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-3 transition hover:shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-600" />
                  <span className="text-xs font-extrabold text-gray-900">LDL Cholesterol ("Bad")</span>
                </div>
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-900 border border-rose-200">
                  142 mg/dL (Elevated)
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-gray-700 font-medium">
                <strong className="text-rose-900">Plain English:</strong> Target is below 100 mg/dL. Reducing saturated fats will help keep your heart healthy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
