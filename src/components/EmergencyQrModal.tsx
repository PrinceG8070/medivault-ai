'use client';

import React from 'react';
import { X, ShieldAlert, Phone, Heart, Activity, Printer } from 'lucide-react';
import { UserProfile } from '@/lib/types';

interface EmergencyQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
}

export default function EmergencyQrModal({ isOpen, onClose, user }: EmergencyQrModalProps) {
  if (!isOpen || !user) return null;

  const patientId = user.patientId || 'MV-8942-X7';
  
  // Construct doctor search portal link
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://medivault.io';
  const qrLinkUrl = `${origin}/doctor/search?patientId=${patientId}`;
  
  // Use public QR generation service
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(qrLinkUrl)}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/75 p-4 backdrop-blur-md animate-in fade-in duration-200 print:bg-white print:p-0">
      {/* Print CSS Override */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-pass-container, .print-pass-container * {
            visibility: visible;
          }
          .print-pass-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            background: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="soft-card relative w-full max-w-lg overflow-hidden rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-200 bg-white print-pass-container">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-900 transition no-print"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Brand Banner */}
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-md">
            <ShieldAlert className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-black text-gray-950 tracking-tight">EMERGENCY MEDICAL PASS</h3>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">MediVault AI Clinical Record</p>
          </div>
        </div>

        {/* Main Card Content */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Vitals baseline list */}
          <div className="md:col-span-7 space-y-4">
            <div>
              <span className="text-[10px] uppercase text-gray-400 font-black block">Patient Name</span>
              <span className="text-base font-black text-gray-950">{user.name || 'Alex Morgan'}</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <span className="text-[10px] uppercase text-gray-400 font-black block">Blood Group</span>
                <span className="text-xs font-black text-rose-600">🩸 {user.bloodGroup || 'O+'}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-gray-400 font-black block">Age</span>
                <span className="text-xs font-bold text-gray-900">{user.age || '38'} yrs</span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-gray-400 font-black block">Gender</span>
                <span className="text-xs font-bold text-gray-900">{user.gender || 'Male'}</span>
              </div>
            </div>

            <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-3 space-y-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-rose-950">
                <ShieldAlert className="h-4 w-4 text-rose-600" />
                <span>Allergies & Medical Alerts</span>
              </div>
              <p className="font-semibold text-rose-900 pl-5">
                {user.allergies || 'Penicillin'}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-gray-700 font-bold">
                <Activity className="h-4 w-4 text-indigo-600" />
                <span>Glucose Baseline: <strong className="text-gray-900 font-black">{user.baselineGlucoseTarget || '70 - 99 mg/dL'}</strong></span>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-700 font-bold">
                <Heart className="h-4 w-4 text-rose-500" />
                <span>BP Baseline: <strong className="text-gray-900 font-black">{user.baselineBPTarget || '< 120/80 mmHg'}</strong></span>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-700 font-bold">
                <Phone className="h-4 w-4 text-emerald-600" />
                <span>ICE Contact: <strong className="text-gray-900 font-black">{user.emergencyContact || '+1 (555) 234-5678'}</strong></span>
              </div>
            </div>
          </div>

          {/* QR Scanner Block */}
          <div className="md:col-span-5 flex flex-col items-center justify-center p-4 rounded-3xl bg-gray-50 border border-gray-200/80 text-center">
            <div className="relative p-2 rounded-2xl bg-white border border-gray-200 shadow-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrImageUrl}
                alt="Emergency Verification QR Code"
                width={140}
                height={140}
                className="rounded-xl border border-gray-100"
              />
            </div>
            <span className="mt-3 text-[10px] font-mono text-gray-500 font-bold uppercase tracking-wider block">Scan for Timeline</span>
            <span className="text-[9px] font-mono text-indigo-600 font-black tracking-tighter mt-0.5">{patientId}</span>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="mt-6 text-[10px] text-gray-400 font-semibold leading-relaxed border-t border-gray-100 pt-4">
          * Notice: This card contains baseline health records saved inside the HIPAA-compliant MediVault AI repository. Scanning the QR code grants verified medical professionals access to the chronological clinical history.
        </p>

        {/* Print / Export Action Button */}
        <button
          onClick={handlePrint}
          className="mt-6 w-full flex items-center justify-center gap-2 rounded-2xl bg-gray-950 py-3.5 text-xs font-black text-white shadow-lg transition hover:bg-gray-800 active:scale-[0.99] no-print"
        >
          <Printer className="h-4 w-4 text-indigo-400" />
          <span>Print Physical Medical Pass</span>
        </button>
      </div>
    </div>
  );
}
