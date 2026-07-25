'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Search, Stethoscope, Download, Printer, Calendar } from 'lucide-react';

function DoctorPortalContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialPatientId = searchParams.get('patientId') || 'MV-8942-X7';

  const [searchInput, setSearchInput] = useState(initialPatientId);
  const [isSearching, setIsSearching] = useState(false);
  const [patientData, setPatientData] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth/session');
        const result = await res.json();
        if (!result.success || !result.user || (result.user.role !== 'DOCTOR' && result.user.role !== 'ADMIN')) {
          router.push('/login');
        }
      } catch {
        router.push('/login');
      }
    };
    checkSession();
  }, [router]);

  const fetchPatientData = async (query: string) => {
    setIsSearching(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/doctor/search?query=${encodeURIComponent(query)}`);
      const result = await res.json();
      if (result.success && result.data) {
        setPatientData(result.data);
      } else {
        setPatientData(null);
        setErrorMsg(result.error || 'No patient record found.');
      }
    } catch {
      setPatientData(null);
      setErrorMsg('Failed to query clinical vault API.');
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    if (initialPatientId) {
      fetchPatientData(initialPatientId);
    }
  }, [initialPatientId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    fetchPatientData(searchInput.trim());
  };

  const handleConsolidatedPrint = () => {
    window.print();
  };

  // Get initials for avatar (e.g. "Alex Morgan" -> "AM")
  const getInitials = (name?: string) => {
    if (!name) return 'PT';
    return name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 flex-1">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600">
              <Stethoscope className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-black text-gray-950">Doctor Clinical Access Portal</h1>
          </div>
          <p className="mt-1 text-xs text-gray-500 font-medium">
            Read-Only Patient Record History & AI Diagnostic Summaries
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleConsolidatedPrint}
            disabled={!patientData}
            className="flex items-center gap-2 rounded-2xl bg-gray-950 px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-gray-800 disabled:opacity-50"
          >
            <Printer className="h-4 w-4" />
            Export Consolidated PDF
          </button>
        </div>
      </div>

      {/* Patient Lookup Search Bar */}
      <div className="soft-card rounded-3xl p-6 shadow-md border border-gray-200 bg-white">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Enter Patient Unique ID (e.g. MV-8942-X7) or email to load records..."
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-xs font-mono text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:bg-white transition"
            />
          </div>

          <div className="flex w-full sm:w-auto items-center gap-3">
            <button
              type="submit"
              disabled={isSearching}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-xs font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50 shadow-sm"
            >
              {isSearching ? 'Fetching Record...' : 'Verify Access & Load'}
            </button>
          </div>
        </form>
        {errorMsg && (
          <p className="mt-3 text-xs text-rose-600 font-bold flex items-center gap-1.5 animate-in fade-in duration-200">
            ❌ {errorMsg}
          </p>
        )}
      </div>

      {/* Active Patient Summary Banner */}
      {patientData && (
        <div className="soft-card rounded-3xl p-6 shadow-xl border border-gray-200 bg-white space-y-6 animate-in fade-in duration-300">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-800 font-extrabold text-lg">
                {getInitials(patientData.patientInfo.name)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-gray-950">{patientData.patientInfo.name}</h2>
                  {patientData.patientInfo.authorizationVerified && (
                    <span className="rounded-full bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      AUTHORIZATION VERIFIED
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 font-mono font-medium mt-0.5">
                  ID: {patientData.patientInfo.id} &bull; DOB: {patientData.patientInfo.dob} &bull; {patientData.patientInfo.gender} &bull; Blood Group: {patientData.patientInfo.bloodGroup}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-3">
                <span className="text-[10px] uppercase text-gray-400 font-bold block">Critical Flags</span>
                <span className={`font-extrabold ${patientData.criticalFlagsCount > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {patientData.criticalFlagsCount} Parameter{patientData.criticalFlagsCount === 1 ? '' : 's'} Exceed Ref
                </span>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-3">
                <span className="text-[10px] uppercase text-gray-400 font-bold block">Allergies</span>
                <span className="font-extrabold text-amber-700">
                  {patientData.patientInfo.allergies && patientData.patientInfo.allergies.length > 0
                    ? patientData.patientInfo.allergies.join(', ')
                    : 'None'}
                </span>
              </div>
            </div>
          </div>

          {/* Timeline History Section */}
          <div className="mt-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-indigo-600" />
                Chronological Medical Timeline
              </h3>
              <span className="text-xs text-gray-400 font-mono font-bold">
                {patientData.timeline.length} Entr{patientData.timeline.length === 1 ? 'y' : 'ies'} Found
              </span>
            </div>

            {patientData.timeline.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-500 border border-dashed border-gray-200 rounded-3xl">
                No clinical records archived for this patient.
              </div>
            ) : (
              patientData.timeline.map((item: any, timelineIdx: number) => (
                <div key={item.id || timelineIdx} className="relative pl-6 border-l-2 border-indigo-500 space-y-3">
                  <div className="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-indigo-600 ring-4 ring-white" />
                  
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold text-indigo-700">{item.date}</span>
                    <span className="rounded-full bg-gray-100 border border-gray-200 px-3 py-0.5 text-[10px] font-mono font-bold text-gray-700">
                      {item.labName}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold text-gray-900">{item.reportTitle}</h4>
                      {item.fileUrl && (
                        <a
                          href={item.fileUrl}
                          download
                          className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:underline"
                        >
                          <Download className="h-3.5 w-3.5" /> View Original Lab PDF
                        </a>
                      )}
                    </div>

                    <p className="text-xs text-gray-800 leading-relaxed bg-white p-3 rounded-xl border border-gray-200 font-medium">
                      <strong className="text-indigo-700">AI Impression:</strong> "{item.aiImpression}"
                    </p>

                    {/* Flagged Values Grid */}
                    {item.flaggedItems && item.flaggedItems.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {item.flaggedItems.map((flag: any, flagIdx: number) => {
                          const isAlert = flag.status === 'ALERT';
                          const cardStyle = isAlert
                            ? 'border-rose-200 bg-rose-50 text-rose-900'
                            : 'border-amber-200 bg-amber-50 text-amber-900';

                          return (
                            <div key={flagIdx} className={`rounded-xl border p-3 text-xs ${cardStyle}`}>
                              <div className="flex justify-between font-bold">
                                <span>{flag.name}</span>
                                <span>{flag.value}</span>
                              </div>
                              <span className="text-[10px] text-gray-500 font-mono">Ref: {flag.ref}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {item.normalParametersCount > 0 && (
                      <p className="text-[10px] text-gray-500 font-bold">
                        🟢 {item.normalParametersCount} other parameters operating in normal reference bounds.
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default function DoctorSearchPage() {
  return (
    <div className="min-h-screen bg-[#F3EFEF] text-gray-900 flex flex-col">
      <Navbar />
      <Suspense fallback={<div className="text-gray-700 text-xs p-8">Loading doctor portal...</div>}>
        <DoctorPortalContent />
      </Suspense>
    </div>
  );
}
