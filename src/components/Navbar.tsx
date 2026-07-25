'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Shield, Activity, User, Upload, LogOut, Menu, X, ChevronRight, FileText, QrCode } from 'lucide-react';
import { getStoredUser, logoutUser } from '@/lib/firebase';
import EmergencyQrModal from './EmergencyQrModal';

import { UserProfile } from '@/lib/types';

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  React.useEffect(() => {
    setUser(getStoredUser());
    const handleUserUpdate = () => {
      setUser(getStoredUser());
    };
    window.addEventListener('medivault_user_updated', handleUserUpdate);
    return () => window.removeEventListener('medivault_user_updated', handleUserUpdate);
  }, []);


  const handleLogout = async () => {
    logoutUser();
    try {
      await fetch('/api/auth/session', { method: 'DELETE' });
    } catch (err) {
      console.error('[Session Logout Error]:', err);
    }
    window.location.href = '/login';
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-gray-200/80 bg-[#F3EFEF]/90 backdrop-blur-md transition-all">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link href="/patient/dashboard" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gray-950 text-white shadow-md transition group-hover:scale-105">
              <Shield className="h-5 w-5 text-indigo-400" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-black tracking-tight text-gray-950">MediVault <span className="text-indigo-600">AI</span></span>
              <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest -mt-1">Clinical Vault</span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5 rounded-full border border-gray-200 bg-white/80 p-1.5 shadow-sm">
            <Link
              href="/patient/dashboard"
              className="rounded-full px-4 py-1.5 text-xs font-black text-gray-900 transition hover:bg-gray-100"
            >
              Dashboard
            </Link>
            <Link
              href="/doctor/search"
              className="rounded-full px-4 py-1.5 text-xs font-bold text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
            >
              Doctor Access
            </Link>
          </nav>

          {/* Desktop User Action Controls */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => setIsQrModalOpen(true)}
              className="flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-black text-rose-800 shadow-sm hover:bg-rose-100 transition duration-200 cursor-pointer"
            >
              <QrCode className="h-3.5 w-3.5 text-rose-600 animate-pulse" />
              <span>Emergency Pass</span>
            </button>

            <div className="flex items-center gap-2.5 rounded-full border border-gray-200 bg-white py-1 px-3 shadow-sm">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-extrabold text-xs">
                {user?.name ? user.name[0] : 'A'}
              </div>
              <span className="text-xs font-bold text-gray-800">{user?.name || 'Alex Morgan'}</span>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-full p-2 text-gray-400 hover:bg-200/60 hover:text-gray-700 transition"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>

          {/* Mobile Hamburger Toggle Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-2xl border border-gray-200 bg-white text-gray-800 shadow-sm"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-b border-gray-200 bg-white px-4 pt-3 pb-6 space-y-3 shadow-xl animate-in slide-in-from-top-2 duration-200">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 font-black text-sm">
                {user?.name ? user.name[0] : 'A'}
              </div>
              <div>
                <h4 className="text-xs font-black text-gray-950">{user?.name || 'Alex Morgan'}</h4>
                <p className="text-[10px] text-gray-500 font-mono">ID: {user?.patientId || 'MV-8942-X7'}</p>
              </div>
            </div>

            <nav className="flex flex-col space-y-1.5">
              <Link
                href="/patient/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-2xl bg-gray-50 px-4 py-3 text-xs font-black text-gray-900"
              >
                <span>Dashboard</span>
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </Link>

              <Link
                href="/doctor/search"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-xs font-bold text-gray-700 hover:bg-gray-50"
              >
                <span>Doctor Portal Search</span>
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </Link>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsQrModalOpen(true);
                }}
                className="flex items-center justify-between rounded-2xl bg-rose-50 border border-rose-100 px-4 py-3 text-xs font-black text-rose-800 text-left"
              >
                <span>Emergency QR Pass</span>
                <QrCode className="h-4 w-4 text-rose-600 animate-pulse" />
              </button>

              <button
                onClick={handleLogout}
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-xs font-bold text-rose-600 hover:bg-rose-50"
              >
                <span>Sign Out</span>
                <LogOut className="h-4 w-4" />
              </button>
            </nav>
          </div>
        )}
      </header>

      <EmergencyQrModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        user={user}
      />
    </>
  );
}

