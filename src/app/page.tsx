'use client';

import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import InteractiveDemo from '@/components/InteractiveDemo';
import { Shield, Sparkles, Activity, QrCode, FileText, Lock, CheckCircle, ArrowRight, Stethoscope, AlertCircle } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F3EFEF] text-gray-900 flex flex-col selection:bg-indigo-600 selection:text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-10 pb-16 md:pt-16 md:pb-24 bg-radial-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-5">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-4 py-1 text-xs font-extrabold text-indigo-900 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600 animate-pulse" />
              <span>Simple AI Health Vault & Vitals Tracker</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl font-black tracking-tight text-gray-950 sm:text-6xl lg:text-6xl leading-tight">
              Medical Reports, <br />
              <span className="bg-gradient-to-r from-indigo-700 via-purple-700 to-emerald-700 bg-clip-text text-transparent">
                Simplified in 1 Line.
              </span>
            </h1>

            {/* Single Line Subheadline */}
            <p className="text-sm sm:text-base font-semibold text-gray-700 max-w-xl mx-auto">
              Upload any lab test. Instant plain-English insights and vital trends.
            </p>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/signup?role=PATIENT"
                className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-2xl bg-gray-950 px-7 py-3.5 text-xs font-black text-white shadow-xl transition hover:bg-gray-800 active:scale-95"
              >
                <span>Get Started as Patient</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/login?role=DOCTOR"
                className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white px-7 py-3.5 text-xs font-black text-gray-900 shadow-sm transition hover:bg-gray-50 active:scale-95"
              >
                <Stethoscope className="h-4 w-4 text-indigo-600" />
                <span>Doctor Portal</span>
              </Link>
            </div>
          </div>

          {/* Interactive Split-Screen Demo Component */}
          <div className="mt-12 max-w-5xl mx-auto">
            <InteractiveDemo />
          </div>
        </div>
      </section>

      {/* Simplified Minimal Features Grid */}
      <section className="py-16 border-t border-gray-200/80 bg-white/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-xl font-black text-gray-950">
              Everything You Need in 3 Simple Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Feature 1 */}
            <div className="soft-card rounded-3xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <FileText className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-black text-gray-900">1-Line AI Summaries</h3>
                <p className="mt-1 text-xs text-gray-600 font-medium">
                  Instant plain-English translation of raw lab numbers.
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="soft-card rounded-3xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <Activity className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-black text-gray-900">Live Vitals Tracker</h3>
                <p className="mt-1 text-xs text-gray-600 font-medium">
                  Track blood pressure, glucose, and heart rate over time.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="soft-card rounded-3xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
                  <Lock className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-black text-gray-900">Encrypted Vault</h3>
                <p className="mt-1 text-xs text-gray-600 font-medium">
                  Private AES-256 cloud record storage.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-gray-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500 font-semibold">
            <div className="flex items-center gap-2 text-gray-800">
              <Shield className="h-4 w-4 text-indigo-600" />
              <span>MediVault AI &copy; 2026. Informational medical tool.</span>
            </div>
            <div className="flex items-center gap-5 text-gray-600">
              <Link href="#" className="hover:text-indigo-600 transition">Privacy</Link>
              <Link href="#" className="hover:text-indigo-600 transition">Terms</Link>
              <Link href="/login?role=DOCTOR" className="hover:text-indigo-600 transition">Doctor Portal</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
