'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { UserRole } from '@/lib/types';
import { loginWithMockOrFirebase } from '@/lib/firebase';
import { Shield, User, Stethoscope, ArrowRight, Mail, Key, UserCheck } from 'lucide-react';

function SignupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = (searchParams.get('role') as UserRole) || 'PATIENT';

  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get('role')) {
      setRole(searchParams.get('role') as UserRole);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const userEmail = email || (role === 'DOCTOR' ? 'dr.sarah@medivault.clinic' : 'alex.morgan@medivault.io');
    const user = await loginWithMockOrFirebase(userEmail, role);

    try {
      await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          role: user.role,
          name: name || user.name,
          patientId: user.patientId,
        }),
      });
    } catch (err) {
      console.error('[Session Sync Error]:', err);
    }

    setTimeout(() => {
      setIsLoading(false);
      if (user.role === 'DOCTOR') {
        router.push('/doctor/search');
      } else {
        router.push('/patient/dashboard');
      }
    }, 600);
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="soft-card rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-200">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 shadow-sm">
            <Shield className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-2xl font-black text-gray-950">Create Account</h2>
          <p className="mt-1 text-xs text-gray-500 font-medium">Start organizing your medical history with AI</p>
        </div>

        {/* Role Toggle Switcher */}
        <div className="mt-6 flex rounded-2xl bg-gray-100 p-1 border border-gray-200">
          <button
            type="button"
            onClick={() => setRole('PATIENT')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
              role === 'PATIENT'
                ? 'bg-white text-gray-950 shadow-md border border-gray-200'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span>Patient</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('DOCTOR')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
              role === 'DOCTOR'
                ? 'bg-white text-gray-950 shadow-md border border-gray-200'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Stethoscope className="h-3.5 w-3.5 text-indigo-600" />
            <span>Doctor / Provider</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700">Full Name</label>
            <div className="relative mt-1">
              <UserCheck className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={role === 'DOCTOR' ? 'Dr. Sarah Jenkins' : 'Alex Morgan'}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-xs font-medium text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:bg-white transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700">Email Address</label>
            <div className="relative mt-1">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === 'DOCTOR' ? 'dr.sarah@hospital.org' : 'patient@example.com'}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-xs font-medium text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:bg-white transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700">Password</label>
            <div className="relative mt-1">
              <Key className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-xs font-medium text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:bg-white transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gray-950 py-3 text-xs font-extrabold text-white shadow-lg transition hover:bg-gray-800 disabled:opacity-50"
          >
            {isLoading ? (
              <span>Registering Account...</span>
            ) : (
              <>
                <span>Get Started as {role === 'DOCTOR' ? 'Doctor' : 'Patient'}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-gray-500 font-medium">
          Already have an account?{' '}
          <Link href={`/login?role=${role}`} className="font-bold text-indigo-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-[#F3EFEF] flex flex-col justify-between">
      <Navbar />
      <div className="py-12 px-4 flex-1 flex items-center justify-center">
        <Suspense fallback={<div className="text-gray-700 text-xs">Loading signup...</div>}>
          <SignupContent />
        </Suspense>
      </div>
    </div>
  );
}
