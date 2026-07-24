'use client';

import React, { useState } from 'react';
import { Heart, Activity, TrendingUp, TrendingDown, AlertTriangle, Info, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import { AiAnalysisResult, TestParameter } from '@/lib/types';

interface ChartPoint {
  label: string;
  val1: number;
  val2?: number;
  note?: string;
}

interface MetricDef {
  id: string;
  title: string;
  currentValue: string;
  currentDate: string;
  previousValue?: string;
  previousDate?: string;
  progressChange?: string;
  unit: string;
  status: 'NORMAL' | 'WARNING' | 'ALERT';
  targetLimit: string;
  spectrumMin: number;
  spectrumMax: number;
  numericVal: number;
  description: string;
  trendWarningText: string;
  chartData: ChartPoint[];
  limitVal1: number;
  colorPrimary: string;
}

interface UnifiedVitalsTrackerProps {
  reports?: AiAnalysisResult[];
  onSelectUpload?: () => void;
}

export default function UnifiedVitalsTracker({ reports = [], onSelectUpload }: UnifiedVitalsTrackerProps) {
  const [selectedId, setSelectedId] = useState<string>('');
  const [activePointIndex, setActivePointIndex] = useState<number | null>(null);

  if (reports.length === 0) {
    return (
      <div className="soft-card rounded-3xl p-8 sm:p-10 text-center border border-gray-200 bg-white shadow-md space-y-4 animate-in fade-in duration-300">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 border border-rose-100 shadow-sm">
          <Heart className="h-7 w-7 fill-rose-500" />
        </div>

        <div className="max-w-md mx-auto space-y-1.5">
          <h3 className="text-lg font-black text-gray-950">No Vitals Tracked Yet</h3>
          <p className="text-xs text-gray-500 font-semibold leading-relaxed">
            Your dynamic trend graphs for blood parameters, glucose, and lab metrics will automatically generate here as soon as you upload your lab report.
          </p>
        </div>
      </div>
    );
  }

  // 🚀 DYNAMIC METRICS GENERATION 100% FROM GEMINI EXTRACTED REPORT DATA
  const generateDynamicMetrics = (): MetricDef[] => {
    const parameterMap: Map<string, { params: TestParameter[]; dates: string[] }> = new Map();

    // Iterate through all user reports (from latest to oldest)
    reports.forEach((report) => {
      const allParams = [...report.flaggedParameters, ...report.normalParameters];
      allParams.forEach((param) => {
        const cleanName = param.name.trim();
        if (!parameterMap.has(cleanName)) {
          parameterMap.set(cleanName, { params: [], dates: [] });
        }
        const entry = parameterMap.get(cleanName)!;
        entry.params.push(param);
        entry.dates.push(report.reportDate || 'Recent');
      });
    });

    const dynamicMetrics: MetricDef[] = [];

    parameterMap.forEach((entry, paramName) => {
      const latestParam = entry.params[0];
      const latestDate = entry.dates[0];

      // Parse numerical value
      const numMatch = latestParam.value.match(/[\d.]+/);
      const numericVal = numMatch ? parseFloat(numMatch[0]) : 10;

      // Extract reference limit number if available
      const refMatch = latestParam.referenceRange.match(/[\d.]+/g);
      const limitVal1 = refMatch && refMatch.length > 1 ? parseFloat(refMatch[1]) : refMatch && refMatch.length === 1 ? parseFloat(refMatch[0]) : numericVal * 1.1;

      // Build chart timeline points
      const chartData: ChartPoint[] = entry.params.map((p, idx) => {
        const valMatch = p.value.match(/[\d.]+/);
        const val = valMatch ? parseFloat(valMatch[0]) : numericVal;
        return {
          label: entry.dates[idx].toUpperCase(),
          val1: val,
          note: `${p.name}: ${p.value} ${p.unit} (${p.explanation || 'Extracted by Gemini AI'})`
        };
      }).reverse(); // chronological order for graph

      const isAlert = latestParam.status === 'ALERT';
      const isWarning = latestParam.status === 'WARNING';
      const status = isAlert ? 'ALERT' : isWarning ? 'WARNING' : 'NORMAL';

      const colorPrimary = isAlert ? '#F43F5E' : isWarning ? '#F59E0B' : '#10B981';

      const minVal = Math.max(0, Math.floor(numericVal * 0.6));
      const maxVal = Math.ceil(Math.max(numericVal * 1.4, limitVal1 * 1.2));

      const trendWarningText = isAlert || isWarning
        ? `⚠️ Flagged Biomarker: ${latestParam.name} is ${latestParam.value} ${latestParam.unit} (Target: ${latestParam.referenceRange}). ${latestParam.explanation}`
        : `✅ Healthy Biomarker: ${latestParam.name} is ${latestParam.value} ${latestParam.unit} operating within normal safe bounds (${latestParam.referenceRange}).`;

      dynamicMetrics.push({
        id: paramName.toLowerCase().replace(/\s+/g, '_'),
        title: paramName,
        currentValue: latestParam.value,
        currentDate: latestDate,
        unit: latestParam.unit,
        status,
        targetLimit: latestParam.referenceRange,
        spectrumMin: minVal,
        spectrumMax: maxVal,
        numericVal,
        description: `Extracted from ${entry.params.length} lab report reading(s)`,
        trendWarningText,
        chartData,
        limitVal1,
        colorPrimary
      });
    });

    return dynamicMetrics;
  };

  const METRICS_DATA = generateDynamicMetrics();
  const activeMetricId = selectedId && METRICS_DATA.some(m => m.id === selectedId) ? selectedId : METRICS_DATA[0]?.id || '';
  const selectedMetric = METRICS_DATA.find((m) => m.id === activeMetricId) || METRICS_DATA[0];

  if (!selectedMetric) return null;

  // SVG Chart Dimensions
  const width = 640;
  const height = 200;
  const padding = 35;

  const minVal = selectedMetric.spectrumMin;
  const maxVal = selectedMetric.spectrumMax;

  const pointsVal1 = selectedMetric.chartData.map((d, index) => {
    const x = selectedMetric.chartData.length > 1
      ? padding + (index * (width - 2 * padding)) / (selectedMetric.chartData.length - 1)
      : width / 2;
    const y = height - padding - ((d.val1 - minVal) / Math.max(1, (maxVal - minVal))) * (height - 2 * padding);
    return { x, y, val: d.val1, label: d.label, note: d.note };
  });

  const pathDVal1 = pointsVal1.reduce((acc, p, i) => (i === 0 ? `M ${p.x},${p.y}` : `${acc} L ${p.x},${p.y}`), '');
  const limitY1 = height - padding - ((selectedMetric.limitVal1 - minVal) / Math.max(1, (maxVal - minVal))) * (height - 2 * padding);
  const currentHoverPoint = activePointIndex !== null ? pointsVal1[activePointIndex] : pointsVal1[pointsVal1.length - 1];

  return (
    <div className="soft-card rounded-3xl p-6 shadow-md border border-gray-200 bg-white space-y-6">
      {/* Container Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-sm">
            <Heart className="h-6 w-6 fill-indigo-500 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-base font-black text-gray-950">Dynamic Report Biomarkers & Health Curve</h2>
            <p className="text-xs text-gray-500 font-semibold">Click any extracted parameter card below to inspect its trend curve</p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-xl shrink-0">
          {METRICS_DATA.length} Extracted Parameters
        </span>
      </div>

      {/* 1. SELECTABLE DYNAMIC VITALS CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {METRICS_DATA.map((metric) => {
          const isSelected = activeMetricId === metric.id;
          const statusBadge =
            metric.status === 'NORMAL'
              ? { text: '🟢 Safe', bg: 'bg-emerald-100 text-emerald-900 border-emerald-300' }
              : metric.status === 'WARNING'
              ? { text: '🟡 Borderline', bg: 'bg-amber-100 text-amber-950 border-amber-300' }
              : { text: '🔴 Flagged', bg: 'bg-rose-100 text-rose-950 border-rose-300' };

          const range = metric.spectrumMax - metric.spectrumMin;
          const percentage = Math.min(100, Math.max(0, ((metric.numericVal - metric.spectrumMin) / Math.max(1, range)) * 100));

          return (
            <button
              key={metric.id}
              onClick={() => {
                setSelectedId(metric.id);
                setActivePointIndex(null);
              }}
              className={`relative overflow-hidden rounded-3xl p-5 text-left transition-all duration-300 border cursor-pointer ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/50 shadow-lg scale-[1.02] ring-2 ring-indigo-500'
                  : 'border-gray-200 bg-gray-50/50 hover:bg-gray-100/80 hover:border-gray-300 shadow-sm'
              }`}
            >
              {isSelected && (
                <span className="absolute top-0 right-0 rounded-bl-2xl bg-indigo-600 px-3 py-1 text-[9px] font-black text-white uppercase tracking-wider shadow-sm">
                  Active Parameter
                </span>
              )}

              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-gray-900 pr-4 truncate">{metric.title}</span>
                <span className={`rounded-full border px-2 py-0.5 text-[9px] font-black shrink-0 ${statusBadge.bg}`}>
                  {statusBadge.text}
                </span>
              </div>

              <div className="mt-3 flex items-baseline justify-between">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black text-gray-950">{metric.currentValue}</span>
                  <span className="text-xs font-bold text-gray-500">{metric.unit}</span>
                </div>
                <span className="text-[10px] font-mono font-bold text-gray-500">{metric.currentDate}</span>
              </div>

              <div className="mt-3 pt-1">
                <div className="flex justify-between text-[9px] font-bold text-gray-500">
                  <span>Ref: {metric.targetLimit}</span>
                </div>
                <div className="mt-1 h-1.5 w-full rounded-full bg-gray-200 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: metric.colorPrimary
                    }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 2. DYNAMIC TREND ANALYSIS WARNING BOX */}
      <div className={`rounded-2xl p-4 border text-xs leading-relaxed transition-all ${
        selectedMetric.status === 'ALERT'
          ? 'bg-rose-50 border-rose-200 text-rose-950'
          : selectedMetric.status === 'WARNING'
          ? 'bg-amber-50 border-amber-200 text-amber-950'
          : 'bg-emerald-50 border-emerald-200 text-emerald-950'
      }`}>
        <div className="flex items-start gap-2.5">
          <ShieldAlert className={`h-5 w-5 shrink-0 mt-0.5 ${
            selectedMetric.status === 'ALERT' ? 'text-rose-600' : selectedMetric.status === 'WARNING' ? 'text-amber-600' : 'text-emerald-600'
          }`} />
          <div>
            <span className="font-black uppercase tracking-wider text-[11px] block mb-0.5">
              Gemini AI Trend Analysis — {selectedMetric.title}
            </span>
            <p className="font-semibold">{selectedMetric.trendWarningText}</p>
          </div>
        </div>
      </div>

      {/* 3. DYNAMIC INTERACTIVE SVG GRAPH FOR SELECTED PARAMETER */}
      <div className="rounded-3xl p-6 shadow-md border border-indigo-200 bg-gradient-to-br from-indigo-50/30 via-white to-gray-50 space-y-4 animate-in fade-in duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-indigo-950 text-white px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider">
                Extracted Biomarker Curve
              </span>
              <h3 className="text-lg font-black text-gray-950">{selectedMetric.title}</h3>
            </div>
            <p className="text-xs text-gray-600 font-semibold mt-0.5">{selectedMetric.description}</p>
          </div>

          {currentHoverPoint && (
            <div className="flex items-center gap-3 bg-white border border-indigo-200 rounded-2xl px-4 py-2 shadow-sm">
              <div className="text-right">
                <span className="text-[10px] font-bold text-gray-500 block uppercase">Extracted Reading ({currentHoverPoint.label})</span>
                <span className="text-base font-black text-indigo-950">{currentHoverPoint.val} <span className="text-xs font-semibold">{selectedMetric.unit}</span></span>
              </div>
              <Sparkles className="h-5 w-5 text-indigo-600" />
            </div>
          )}
        </div>

        {/* DYNAMIC INTERACTIVE SVG CHART */}
        <div className="relative h-64 w-full pt-4 cursor-pointer">
          <svg className="h-full w-full overflow-visible" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
            <defs>
              <linearGradient id={`grad_${selectedMetric.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={selectedMetric.colorPrimary} stopOpacity="0.35" />
                <stop offset="100%" stopColor={selectedMetric.colorPrimary} stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Target Threshold Line */}
            {limitY1 >= 0 && limitY1 <= height && (
              <>
                <line x1="0" y1={limitY1} x2={width} y2={limitY1} stroke="#F43F5E" strokeDasharray="5 4" strokeWidth="1.8" />
                <text x={width - 12} y={limitY1 - 6} textAnchor="end" fill="#F43F5E" className="text-[11px] font-extrabold font-mono">
                  Ref Limit ({selectedMetric.limitVal1} {selectedMetric.unit})
                </text>
              </>
            )}

            {/* Background Grid Horizontal Lines */}
            <line x1="0" y1="140" x2={width} y2="140" stroke="#94A3B8" strokeOpacity="0.25" strokeDasharray="3 3" />
            <line x1="0" y1="90" x2={width} y2="90" stroke="#94A3B8" strokeOpacity="0.25" strokeDasharray="3 3" />

            {/* Area Fill */}
            <path
              d={`${pathDVal1} L ${pointsVal1[pointsVal1.length - 1].x},${height - padding} L ${pointsVal1[0].x},${height - padding} Z`}
              fill={`url(#grad_${selectedMetric.id})`}
            />

            {/* Dynamic Curve */}
            <path
              d={pathDVal1}
              fill="none"
              stroke={selectedMetric.colorPrimary}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Data Points */}
            {pointsVal1.map((p, idx) => {
              const isPointSelected = activePointIndex === idx || (activePointIndex === null && idx === pointsVal1.length - 1);
              const isSpike = selectedMetric.status !== 'NORMAL';

              return (
                <g key={idx} onClick={() => setActivePointIndex(idx)} className="cursor-pointer">
                  {isPointSelected && (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="11"
                      fill={selectedMetric.colorPrimary}
                      fillOpacity="0.2"
                      className="animate-ping"
                    />
                  )}

                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isPointSelected ? 8 : 5.5}
                    fill={isSpike ? '#F43F5E' : isPointSelected ? selectedMetric.colorPrimary : '#FFFFFF'}
                    stroke={isSpike ? '#991B1B' : selectedMetric.colorPrimary}
                    strokeWidth="3.5"
                  />

                  <text
                    x={p.x}
                    y={p.y - 14}
                    textAnchor="middle"
                    fill={isSpike ? '#991B1B' : '#0F172A'}
                    className={`text-[11px] font-mono ${isPointSelected ? 'font-black scale-110' : 'font-bold'}`}
                  >
                    {p.val}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* X-Axis Timeline Dates */}
        <div className="flex justify-between border-t border-indigo-100 pt-3 px-4 text-xs font-black text-gray-900 font-mono">
          {selectedMetric.chartData.map((d, i) => (
            <button
              key={i}
              onClick={() => setActivePointIndex(i)}
              className={`px-2 py-1 rounded-xl transition ${
                activePointIndex === i || (activePointIndex === null && i === selectedMetric.chartData.length - 1)
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Selected Data Point Note & Action Box */}
        {currentHoverPoint?.note && (
          <div className="rounded-2xl bg-white border border-gray-200 p-3.5 flex items-center justify-between text-xs shadow-sm">
            <span className="font-bold text-gray-700 flex items-center gap-2">
              <Info className="h-4 w-4 text-indigo-600" />
              <strong>{currentHoverPoint.label} Parameter Details:</strong> {currentHoverPoint.note}
            </span>
            <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
              {currentHoverPoint.val} {selectedMetric.unit}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
