import React from 'react';
import Link from 'next/link';
import { Plus, User, Activity, QrCode } from 'lucide-react';

interface FloatingDockProps {
  onOpenUpload?: () => void;
  onOpenQrPass?: () => void;
  patientName?: string;
  patientId?: string;
}

export default function FloatingDock({ onOpenUpload, onOpenQrPass, patientName = 'Alex Morgan', patientId = 'MV-8942-X7' }: FloatingDockProps) {
  return (
    <>
      <div className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 flex items-center justify-between gap-4 px-4 py-2.5 rounded-full bg-gray-950 text-white shadow-2xl transition-all duration-300 border border-gray-800">
        {/* Main Floating Action Plus Button (matching reference image) */}
        <button
          onClick={onOpenUpload}
          className="flex h-12 w-32 items-center justify-center gap-2 rounded-full bg-slate-900 border border-gray-800 text-white font-bold text-sm shadow-md transition hover:bg-slate-800 hover:scale-105 active:scale-95"
        >
          <Plus className="h-6 w-6 stroke-[2.5]" />
        </button>

        {/* Dashboard Shortcut */}
        <Link
          href="/patient/dashboard"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-900 border border-gray-800 text-indigo-400 transition hover:bg-gray-800 hover:scale-105 active:scale-95"
          title="Life Track"
        >
          <Activity className="h-5 w-5" />
        </Link>

        {/* Emergency QR Pass shortcut */}
        {onOpenQrPass && (
          <button
            onClick={onOpenQrPass}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-900 border border-gray-800 text-rose-400 transition hover:bg-gray-800 hover:scale-105 active:scale-95 cursor-pointer"
            title="Emergency Medical Pass"
          >
            <QrCode className="h-5 w-5 animate-pulse text-rose-500" />
          </button>
        )}

        {/* User Profile Avatar Dock (matching reference image right icon) */}
        <Link
          href="/login"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-900 text-white border border-gray-800 transition hover:bg-gray-800 hover:scale-105 active:scale-95"
          title="User Profile"
        >
          <User className="h-6 w-6" />
        </Link>
      </div>
    </>
  );
}

