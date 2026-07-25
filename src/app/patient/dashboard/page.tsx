'use client';

import React, { useState, useEffect, useRef } from 'react';
import Navbar from '@/components/Navbar';
import UnifiedVitalsTracker from '@/components/UnifiedVitalsTracker';
import ReportUploadZone from '@/components/ReportUploadZone';
import AiInsightsGrid from '@/components/AiInsightsGrid';
import FloatingDock from '@/components/FloatingDock';
import OnboardingModal from '@/components/OnboardingModal';
import AiChatbot from '@/components/AiChatbot';
import EmergencyQrModal from '@/components/EmergencyQrModal';
import { AiAnalysisResult, UserProfile } from '@/lib/types';
import { getStoredUser } from '@/lib/firebase';
import { FileText, Download, Sparkles, ShieldCheck, Heart, User, Phone, Plus } from 'lucide-react';

export default function PatientDashboard() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  
  // Starts EMPTY for new accounts! No hardcoded predefined static reports.
  const [reportsList, setReportsList] = useState<AiAnalysisResult[]>([]);
  const [activeReportId, setActiveReportId] = useState<string>('overall');
  const [uploadedFileNames, setUploadedFileNames] = useState<string[]>([]);

  const uploadSectionRef = useRef<HTMLDivElement>(null);

  const loadUserReports = (usr: UserProfile) => {
    const storageKey = `medivault_patient_reports_${usr.email || usr.id || 'default'}`;
    const savedReports = localStorage.getItem(storageKey);
    if (savedReports) {
      try {
        const parsedReports: AiAnalysisResult[] = JSON.parse(savedReports);
        if (Array.isArray(parsedReports) && parsedReports.length > 0) {
          setReportsList(parsedReports);
          setActiveReportId('overall');
          setUploadedFileNames(parsedReports.map((r) => r.reportTitle));
        }
      } catch (e) {}
    }
  };

  useEffect(() => {
    const initProfileAndReports = async () => {
      // 1. Load user profile from server session
      let activeUser: UserProfile | null = null;
      try {
        const sessionRes = await fetch('/api/auth/session');
        const sessionResult = await sessionRes.json();
        if (sessionResult.success && sessionResult.user) {
          activeUser = sessionResult.user;
        }
      } catch (err) {
        console.warn('Failed to load server session, trying local cache.', err);
      }

      if (!activeUser) {
        const savedLocalProfile = localStorage.getItem('medivault_user_profile');
        if (savedLocalProfile) {
          try {
            activeUser = JSON.parse(savedLocalProfile);
          } catch (e) {}
        }
      }
      
      if (!activeUser) {
        activeUser = getStoredUser();
      }

      // 2. Fetch from database if email is available to update cache
      if (activeUser && activeUser.email) {
        try {
          const res = await fetch(`/api/patient/profile?email=${encodeURIComponent(activeUser.email)}`);
          const result = await res.json();
          if (result.success && result.data) {
            activeUser = {
              ...activeUser,
              ...result.data,
            };
            localStorage.setItem('medivault_user_profile', JSON.stringify(activeUser));
          }
        } catch (dbErr) {
          console.warn('Unable to sync profile with database, using local profile cache.', dbErr);
        }
      }

      if (activeUser) {
        setUser(activeUser);
        loadUserReports(activeUser);
        // Only show onboarding if the database profile targets are missing
        if (!activeUser.baselineGlucoseTarget && !activeUser.baselineBPTarget) {
          setShowOnboarding(true);
        }
      } else {
        const defaultUser: UserProfile = {
          id: 'usr_guest',
          email: 'patient@medivault.io',
          name: 'New Patient',
          role: 'PATIENT',
          patientId: 'MV-8942-X7',
        };
        setUser(defaultUser);
        setShowOnboarding(true);
      }
    };

    initProfileAndReports();
  }, []);



  const handleOnboardingComplete = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    localStorage.setItem('medivault_onboarded', 'true');
    setShowOnboarding(false);
    loadUserReports(updatedUser);
  };

  const handleAnalysisComplete = (result: AiAnalysisResult, fileName: string) => {
    const newReportId = `rep_${Date.now()}`;
    const newReport: AiAnalysisResult = {
      ...result,
      reportId: newReportId,
      reportTitle: result.reportTitle || fileName.replace(/\.[^/.]+$/, "").replace(/_/g, " "),
      reportDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      reportCategory: result.reportCategory || 'Uploaded Lab Report'
    };

    setUploadedFileNames((prev) => [...prev, fileName]);
    setReportsList((prev) => {
      const updated = [newReport, ...prev];
      const storageKey = `medivault_patient_reports_${user?.email || user?.id || 'default'}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
      return updated;
    });
    setActiveReportId(newReportId);
  };

  const handleRemoveReport = async (reportId: string) => {
    if (!window.confirm('Are you sure you want to delete this report? This will also remove its associated health metrics.')) {
      return;
    }

    try {
      const res = await fetch(`/api/patient/reports?reportId=${reportId}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        console.warn('Could not delete report from server database.');
      }
    } catch (err) {
      console.error('Error deleting report from server:', err);
    }

    const storageKey = `medivault_patient_reports_${user?.email || user?.id || 'default'}`;
    const updatedReports = reportsList.filter((r) => r.reportId !== reportId);
    
    setReportsList(updatedReports);
    setUploadedFileNames(updatedReports.map((r) => r.reportTitle));
    localStorage.setItem(storageKey, JSON.stringify(updatedReports));
    setActiveReportId('overall');
  };

  const scrollToUpload = () => {
    uploadSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeReport = reportsList.find(r => r.reportId === activeReportId) || reportsList[0];

  return (
    <div className="min-h-screen bg-[#F3EFEF] text-gray-900 flex flex-col pb-28">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-8 flex-1">
        {/* Welcome & Profile Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200/80 pb-5">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-black text-gray-950">
                Life Track — {user?.name || 'New Patient'}
              </h1>
              <span className={`rounded-full border px-3 py-0.5 text-xs font-bold ${
                reportsList.length > 0 ? 'bg-emerald-100 border-emerald-200 text-emerald-800' : 'bg-gray-100 border-gray-200 text-gray-600'
              }`}>
                {reportsList.length} Reports Tracked
              </span>
              {user?.bloodGroup && (
                <span className="rounded-full bg-indigo-100 border border-indigo-200 px-2.5 py-0.5 text-xs font-black text-indigo-900">
                  🩸 {user.bloodGroup}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-gray-600 font-semibold flex items-center gap-2 flex-wrap">
              <span>Patient ID: <strong className="font-mono text-indigo-700">{user?.patientId || 'MV-8942-X7'}</strong></span>
              {user?.phone && <span>&bull; Phone: <strong className="text-gray-900">{user.phone}</strong></span>}
              {user?.age && <span>&bull; Age: <strong className="text-gray-900">{user.age} yrs ({user.gender || 'Male'})</strong></span>}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowOnboarding(true)}
              className="flex items-center gap-1.5 rounded-2xl border border-gray-300 bg-white px-3.5 py-2 text-xs font-bold text-gray-800 shadow-sm hover:bg-gray-50 transition"
            >
              <User className="h-4 w-4 text-indigo-600" />
              Edit Personal Profile
            </button>

            <span className="flex items-center gap-1.5 rounded-2xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-gray-700 shadow-sm">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              HIPAA Compliant
            </span>
          </div>
        </div>

        {/* SECTION 1 (TOP): AI REPORT INSIGHTS */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-black uppercase tracking-wider text-gray-900">AI Medical Report Analysis</h2>
            </div>
            {reportsList.length > 0 && (
              <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-xl">
                {reportsList.length} Reports Archived
              </span>
            )}
          </div>

          <AiInsightsGrid
            reports={reportsList}
            activeReportId={activeReportId}
            onSelectReport={setActiveReportId}
            onSelectUpload={scrollToUpload}
            onRemoveReport={handleRemoveReport}
          />
        </section>

        {/* SECTION 2: DYNAMIC VITALS TRACKER & INTERACTIVE GRAPH */}
        <section className="space-y-3 pt-2">
          <UnifiedVitalsTracker reports={reportsList} onSelectUpload={scrollToUpload} />
        </section>

        {/* SECTION 3: UPLOAD DROPZONE */}
        <section ref={uploadSectionRef} className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-wider text-gray-900 flex items-center gap-2">
              <FileText className="h-4 w-4 text-indigo-600" />
              Upload New Lab Report (PDF / Image)
            </h2>
            <span className="text-[11px] text-gray-500 font-mono font-bold">Gemini AI Vision OCR Active</span>
          </div>
          <ReportUploadZone
            existingFileNames={uploadedFileNames}
            patientName={user?.name || 'Patient'}
            onAnalysisComplete={handleAnalysisComplete}
          />
        </section>
      </main>

      {/* Floating Action Dock */}
      <FloatingDock
        onOpenUpload={scrollToUpload}
        onOpenQrPass={() => setIsQrModalOpen(true)}
        patientName={user?.name || 'Alex Morgan'}
        patientId={user?.patientId || 'MV-8942-X7'}
      />

      {/* Personal Details Onboarding Modal */}
      {showOnboarding && user && (
        <OnboardingModal user={user} onComplete={handleOnboardingComplete} />
      )}

      {/* Interactive AI Assistant Chatbot */}
      {activeReport && <AiChatbot analysis={activeReport} />}

      {/* Emergency medical QR pass card */}
      <EmergencyQrModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        user={user}
      />
    </div>
  );
}
