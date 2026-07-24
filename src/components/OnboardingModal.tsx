'use client';

import React, { useState } from 'react';
import { Shield, User, Heart, AlertTriangle, Phone, ArrowRight, CheckCircle2, Activity } from 'lucide-react';
import { UserProfile } from '@/lib/types';
import { setStoredUser } from '@/lib/firebase';

interface OnboardingModalProps {
  user: UserProfile;
  onComplete: (updatedUser: UserProfile) => void;
}

export default function OnboardingModal({ user, onComplete }: OnboardingModalProps) {
  const [step, setStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Format initial name cleanly so email address is not shown in the input box
  const initialDefaultName = user.name && !user.name.includes('@') && user.name !== 'Alex Morgan'
    ? user.name
    : user.email
    ? user.email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
    : '';

  const [fullName, setFullName] = useState(initialDefaultName);
  const [phone, setPhone] = useState(user.phone || '+1 (555) 382-9901');
  const [age, setAge] = useState(user.age?.toString() || '38');
  const [gender, setGender] = useState(user.gender || 'Male');
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup || 'O+');
  
  // Baselines & Medical History
  const [baselineGlucose, setBaselineGlucose] = useState(user.baselineGlucoseTarget || '70 - 99 mg/dL');
  const [baselineBP, setBaselineBP] = useState(user.baselineBPTarget || '< 120/80 mmHg');
  const [allergies, setAllergies] = useState(user.allergies || 'Penicillin');
  const [conditions, setConditions] = useState(user.conditions || 'Borderline High Fasting Glucose');
  const [emergencyContact, setEmergencyContact] = useState(user.emergencyContact || '+1 (555) 234-5678');

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg('');
    const generatedPatientId = user.patientId || `MV-${Math.floor(1000 + Math.random() * 9000)}-X${Math.floor(1 + Math.random() * 9)}`;
    const updatedUser: UserProfile = {
      ...user,
      name: fullName.trim() || user.email?.split('@')[0] || 'Patient',
      phone,
      age: age ? String(age) : undefined,
      gender,
      bloodGroup,
      baselineGlucoseTarget: baselineGlucose,
      baselineBPTarget: baselineBP,
      allergies,
      conditions,
      emergencyContact,
      patientId: generatedPatientId,
    };

    try {
      const res = await fetch('/api/patient/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setStoredUser(data.data);
        onComplete(data.data);
      } else {
        setErrorMsg(data.error || 'Failed to save profile to clinical vault.');
        // local fallback
        setStoredUser(updatedUser);
        onComplete(updatedUser);
      }
    } catch (err: any) {
      setErrorMsg('Profile saved offline due to connection issues.');
      setStoredUser(updatedUser);
      onComplete(updatedUser);
    } finally {
      setIsSaving(false);
    }
  };


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/75 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="soft-card relative w-full max-w-xl overflow-hidden rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-200 bg-white">
        {/* Header Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-sm">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-gray-950">Patient Personal Details Setup</h3>
              <p className="text-xs text-gray-500 font-semibold">Step {step} of 2 &bull; Personalize Vault & Normal Ranges</p>
            </div>
          </div>
          <div className="flex gap-2">
            <div className={`h-2.5 w-10 rounded-full transition-all ${step >= 1 ? 'bg-indigo-600' : 'bg-gray-200'}`} />
            <div className={`h-2.5 w-10 rounded-full transition-all ${step >= 2 ? 'bg-indigo-600' : 'bg-gray-200'}`} />
          </div>
        </div>

        <form onSubmit={handleFinish} className="mt-6">
          {step === 1 ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-800">Full Legal Name</label>
                <div className="relative mt-1">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="Enter your full name"
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-xs font-bold text-gray-900 focus:border-indigo-500 focus:bg-white focus:outline-none shadow-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-800">Mobile Phone Number</label>
                  <div className="relative mt-1">
                    <Phone className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      placeholder="+1 (555) 000-0000"
                      className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-xs font-bold text-gray-900 focus:border-indigo-500 focus:bg-white focus:outline-none shadow-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-gray-800">Age</label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      required
                      className="mt-1 w-full rounded-2xl border border-gray-200 bg-gray-50 py-2.5 px-3 text-xs font-bold text-gray-900 focus:border-indigo-500 focus:bg-white focus:outline-none shadow-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-800">Gender</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-gray-200 bg-gray-50 py-2.5 px-2 text-xs font-bold text-gray-900 focus:border-indigo-500 focus:bg-white focus:outline-none shadow-sm"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-800">Blood Group</label>
                <div className="mt-1.5 grid grid-cols-4 gap-2">
                  {['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'].map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => setBloodGroup(bg)}
                      className={`rounded-xl py-2 text-xs font-black transition border ${
                        bloodGroup === bg
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-[1.02]'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {bg}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="mt-6 w-full flex items-center justify-center gap-2 rounded-2xl bg-gray-950 py-3.5 text-xs font-extrabold text-white shadow-lg transition hover:bg-gray-800 active:scale-[0.99]"
              >
                <span>Continue to Health Baselines & Normal Ranges</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-800 flex items-center gap-1">
                    <Activity className="h-3.5 w-3.5 text-amber-500" />
                    Target Glucose Baseline
                  </label>
                  <input
                    type="text"
                    value={baselineGlucose}
                    onChange={(e) => setBaselineGlucose(e.target.value)}
                    placeholder="e.g. 70 - 99 mg/dL"
                    className="mt-1 w-full rounded-2xl border border-gray-200 bg-gray-50 py-2.5 px-3 text-xs font-bold text-gray-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-800 flex items-center gap-1">
                    <Heart className="h-3.5 w-3.5 text-rose-500" />
                    Target BP Baseline
                  </label>
                  <input
                    type="text"
                    value={baselineBP}
                    onChange={(e) => setBaselineBP(e.target.value)}
                    placeholder="e.g. < 120/80 mmHg"
                    className="mt-1 w-full rounded-2xl border border-gray-200 bg-gray-50 py-2.5 px-3 text-xs font-bold text-gray-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-800">Known Medical Conditions</label>
                <input
                  type="text"
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                  placeholder="e.g. Borderline High Fasting Glucose, Mild Hypertension"
                  className="mt-1 w-full rounded-2xl border border-gray-200 bg-gray-50 py-2.5 px-3 text-xs font-semibold text-gray-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-800">Known Allergies (if any)</label>
                <input
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  placeholder="e.g. Penicillin, Peanuts, Latex"
                  className="mt-1 w-full rounded-2xl border border-gray-200 bg-gray-50 py-2.5 px-3 text-xs font-semibold text-gray-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-800">ICE Emergency Contact Phone</label>
                <input
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  required
                  className="mt-1 w-full rounded-2xl border border-gray-200 bg-gray-50 py-2.5 px-3 text-xs font-semibold text-gray-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p className="text-[11px] font-bold text-rose-600 mt-2">
                  ⚠️ {errorMsg}
                </p>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  disabled={isSaving}
                  className="flex-1 rounded-2xl border border-gray-300 bg-white py-3.5 text-xs font-bold text-gray-800 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Back
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-xs font-extrabold text-white shadow-lg transition hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isSaving ? 'Saving Profile...' : 'Save & Launch Vault'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
