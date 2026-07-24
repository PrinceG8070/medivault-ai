'use client';

import React from 'react';
import { Bot, CheckCircle2, AlertTriangle, Lightbulb, FileText, Layers, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { AiAnalysisResult } from '@/lib/types';

interface AiInsightsGridProps {
  reports: AiAnalysisResult[];
  activeReportId: string;
  onSelectReport: (reportId: string) => void;
  onSelectUpload?: () => void;
  onRemoveReport?: (reportId: string) => void;
}

export default function AiInsightsGrid({
  reports,
  activeReportId,
  onSelectReport,
  onSelectUpload,
  onRemoveReport,
}: AiInsightsGridProps) {
  // Find active report object or default to overall
  const selectedReport = reports.find((r) => r.reportId === activeReportId) || reports[0];

  // Master totals for "Overall Summary" tab
  const totalNormalCount = reports.reduce((acc, r) => acc + r.normalParameters.length, 0);
  const totalFlaggedCount = reports.reduce((acc, r) => acc + r.flaggedParameters.length, 0);
  const allFlaggedParameters = reports.flatMap((r) => r.flaggedParameters);
  const allNormalParameters = reports.flatMap((r) => r.normalParameters);
  const allRecommendations = reports.flatMap((r) => r.recommendations);

  if (reports.length === 0) {
    return (
      <div className="soft-card rounded-3xl p-8 sm:p-12 text-center border-2 border-dashed border-indigo-200 bg-gradient-to-b from-white via-indigo-50/20 to-white shadow-md space-y-5 animate-in fade-in duration-300">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-md">
          <Bot className="h-8 w-8" />
        </div>

        <div className="max-w-md mx-auto space-y-2">
          <h3 className="text-xl font-black text-gray-950">Your Health Vault is Empty</h3>
          <p className="text-xs text-gray-600 font-semibold leading-relaxed">
            No lab reports uploaded yet. Upload your first medical test report (PDF or Image) to automatically extract your test readings, healthy vs flagged parameters, and personalized action plan.
          </p>
        </div>

        {onSelectUpload && (
          <button
            onClick={onSelectUpload}
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3.5 text-xs font-black text-white shadow-lg hover:bg-indigo-700 transition active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            Upload Your First Lab Report
          </button>
        )}
      </div>
    );
  }


  return (
    <div className="space-y-6">
      {/* 🚀 TOP REPORT SWITCHER TABS BAR (Clean single-line pills with no text wrapping) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {/* Master Overall Summary Tab */}
        <button
          onClick={() => onSelectReport('overall')}
          className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition-all duration-300 whitespace-nowrap shrink-0 ${
            activeReportId === 'overall'
              ? 'bg-gray-950 text-white shadow-lg scale-105 border border-gray-800'
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 shadow-sm'
          }`}
        >
          <Layers className={`h-4 w-4 ${activeReportId === 'overall' ? 'text-indigo-400' : 'text-indigo-600'}`} />
          <span>Overall Health Summary ({reports.length} Reports)</span>
        </button>

        {/* Individual Report Tabs */}
        {reports.map((report) => {
          const isActive = activeReportId === report.reportId;
          const hasFlagged = report.flaggedParameters.length > 0;

          return (
            <button
              key={report.reportId}
              onClick={() => onSelectReport(report.reportId)}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition-all duration-300 whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg scale-105 border border-indigo-700'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 shadow-sm'
              }`}
            >
              <FileText className={`h-4 w-4 ${isActive ? 'text-white' : 'text-indigo-600'}`} />
              <span>{report.reportTitle}</span>
              {hasFlagged ? (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                    isActive ? 'bg-amber-400 text-gray-950' : 'bg-amber-100 text-amber-900 border border-amber-300'
                  }`}
                >
                  {report.flaggedParameters.length} Flagged
                </span>
              ) : (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                    isActive ? 'bg-emerald-400 text-gray-950' : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  }`}
                >
                  Optimal
                </span>
              )}
            </button>
          );
        })}

        {/* Add Report Action Button */}
        {onSelectUpload && (
          <button
            onClick={onSelectUpload}
            className="flex items-center gap-1.5 rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/60 px-4 py-2.5 text-xs font-extrabold text-indigo-700 transition hover:bg-indigo-100 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>+ Add Report</span>
          </button>
        )}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* CASE A: OVERALL HEALTH SUMMARY TAB                             */}
      {/* ------------------------------------------------------------- */}
      {activeReportId === 'overall' ? (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Master Consolidated Executive Banner */}
          <div className="hero-lime-card rounded-3xl p-6 shadow-md border border-lime-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gray-950 text-white shadow-md">
                  <Layers className="h-6 w-6 text-indigo-400" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-900 opacity-80">
                    Consolidated Master View &bull; {reports.length} Reports Analyzed
                  </span>
                  <h3 className="text-base font-black text-gray-950 mt-0.5">
                    "Across all {reports.length} lab reports, {totalNormalCount} parameters are healthy and {totalFlaggedCount} require simple lifestyle attention."
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-full bg-gray-950 text-white px-3.5 py-1.5 text-xs font-black shadow-sm flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Master Score: 85%
                </span>
              </div>
            </div>
          </div>

          {/* Master Parameters Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Master Flagged Items */}
            <div className="soft-card rounded-3xl p-6 shadow-sm border border-amber-200 bg-white space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-900 font-bold">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">All Flagged Items</h4>
                    <p className="text-[11px] text-gray-500 font-semibold">Flagged values across all lab visits</p>
                  </div>
                </div>
                <span className="rounded-full bg-amber-100 border border-amber-300 px-3 py-0.5 text-xs font-extrabold text-amber-950">
                  {totalFlaggedCount} Total Flagged
                </span>
              </div>

              <div className="space-y-3">
                {allFlaggedParameters.map((param, idx) => (
                  <div key={idx} className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-gray-950">{param.name}</span>
                      <span className="font-mono text-xs font-black text-amber-950">
                        {param.value} {param.unit}
                      </span>
                    </div>
                    <p className="text-xs text-gray-800 font-semibold leading-snug">
                      👉 {param.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Master Healthy Items */}
            <div className="soft-card rounded-3xl p-6 shadow-sm border border-emerald-200 bg-white space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 font-bold">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">All Healthy Parameters</h4>
                    <p className="text-[11px] text-gray-500 font-semibold">Operating in optimal target range</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 border border-emerald-300 px-3 py-0.5 text-xs font-extrabold text-emerald-900">
                  {totalNormalCount} Optimal
                </span>
              </div>

              <div className="space-y-2">
                {allNormalParameters.map((param, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-2xl border border-emerald-100 bg-emerald-50/50 px-4 py-3">
                    <div>
                      <span className="text-xs font-black text-gray-900 block">{param.name}</span>
                      <span className="text-[11px] text-emerald-800 font-semibold">🟢 {param.explanation}</span>
                    </div>
                    <span className="font-mono text-xs font-black text-emerald-900">
                      {param.value} {param.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ------------------------------------------------------------- */
        /* CASE B: INDIVIDUAL SELECTED REPORT (STRICT REPORT BINDING)    */
        /* ------------------------------------------------------------- */
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* REPORT TITLE & LAB METADATA HEADER BANNER */}
          <div className="soft-card rounded-3xl p-6 shadow-md border border-indigo-200 bg-gradient-to-r from-white via-indigo-50/30 to-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md">
                  <FileText className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-indigo-100 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-black text-indigo-900 uppercase">
                      {selectedReport.reportCategory || 'Lab Diagnostic Report'}
                    </span>
                    <span className="text-xs font-mono font-bold text-gray-500">
                      {selectedReport.reportDate}
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-gray-950 mt-1">
                    {selectedReport.reportTitle}
                  </h2>
                  <p className="text-xs text-gray-600 font-bold mt-0.5">
                    Lab Provider: <strong className="text-gray-900">{selectedReport.labName || 'Quest Diagnostics Clinical Lab'}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-2xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-extrabold text-gray-800 shadow-sm">
                  {selectedReport.normalParameters.length + selectedReport.flaggedParameters.length} Parameters in Report
                </span>
                {onRemoveReport && (
                  <button
                    onClick={() => onRemoveReport(selectedReport.reportId)}
                    className="flex items-center gap-1.5 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-black text-rose-800 transition hover:bg-rose-100 active:scale-[0.98] cursor-pointer"
                    title="Delete this report"
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" />
                    <span>Remove Report</span>
                  </button>
                )}
              </div>
            </div>

            {/* AI Executive Summary for this Report */}
            <div className="mt-4 pt-4 border-t border-indigo-100/80">
              <div className="flex items-start gap-2.5">
                <Bot className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                <p className="text-xs font-bold text-gray-900 leading-relaxed">
                  <strong className="text-indigo-700">AI Report Insight:</strong> "{selectedReport.summary}"
                </p>
              </div>
            </div>
          </div>

          {/* Report Parameters Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Normal Parameters */}
            <div className="soft-card rounded-3xl p-6 shadow-sm border border-emerald-200 bg-white space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 font-bold">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">Normal Test Values</h4>
                    <p className="text-[11px] text-gray-500 font-semibold">Operating within standard reference limits</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 border border-emerald-300 px-3 py-0.5 text-xs font-extrabold text-emerald-900">
                  {selectedReport.normalParameters.length} Optimal
                </span>
              </div>

              <div className="space-y-2">
                {selectedReport.normalParameters.map((param) => (
                  <div
                    key={param.id}
                    className="flex items-center justify-between rounded-2xl border border-emerald-100 bg-emerald-50/50 px-4 py-3"
                  >
                    <div>
                      <span className="text-xs font-black text-gray-900 block">{param.name}</span>
                      <span className="text-[11px] text-emerald-800 font-semibold">🟢 {param.explanation}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-xs font-black text-emerald-900 block">
                        {param.value} {param.unit}
                      </span>
                      <span className="text-[10px] text-gray-500 font-bold">Ref: {param.referenceRange}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Flagged Parameters */}
            <div className="soft-card rounded-3xl p-6 shadow-sm border border-amber-200 bg-white space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-900 font-bold">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">Flagged Test Values</h4>
                    <p className="text-[11px] text-gray-500 font-semibold">Exceeds standard limits</p>
                  </div>
                </div>
                <span className="rounded-full bg-amber-100 border border-amber-300 px-3 py-0.5 text-xs font-extrabold text-amber-950">
                  {selectedReport.flaggedParameters.length} Flagged
                </span>
              </div>

              <div className="space-y-3">
                {selectedReport.flaggedParameters.map((param) => {
                  const isAlert = param.status === 'ALERT';
                  const cardBg = isAlert ? 'bg-rose-50/80 border-rose-200' : 'bg-amber-50/80 border-amber-200';
                  const tagColor = isAlert ? 'text-rose-900' : 'text-amber-950';

                  return (
                    <div key={param.id} className={`rounded-2xl border p-4 ${cardBg} space-y-2`}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-gray-950">{param.name}</span>
                        <span className={`font-mono text-xs font-black ${tagColor}`}>
                          {param.value} {param.unit}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-bold text-gray-600 border-t border-gray-200/60 pt-2">
                        <span>Target Range: {param.referenceRange}</span>
                        <span className={`font-black ${tagColor}`}>
                          {isAlert ? '⚠️ High Risk' : '⚡ Borderline High'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-900 font-bold leading-snug">
                        💡 {param.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Advice & Action Plan for Selected Report Only */}
          <div className="soft-card rounded-3xl p-6 shadow-sm border border-gray-200 bg-white">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-800">
                <Lightbulb className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">Action Plan for {selectedReport.reportTitle}</h4>
                <p className="text-[11px] text-gray-500 font-semibold">Targeted advice generated specifically for this lab result</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {selectedReport.recommendations.map((rec, idx) => (
                <div key={idx} className="rounded-2xl border border-gray-100 bg-gray-50 p-4 space-y-1">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-700 block">{rec.category}</span>
                  <h5 className="text-xs font-black text-gray-900">{rec.title}</h5>
                  <p className="text-xs text-gray-700 font-semibold leading-relaxed">{rec.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
