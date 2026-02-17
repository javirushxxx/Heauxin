
import React, { useState, useEffect } from 'react';
import { AppState } from '../types';
import { AlertIcon, ShieldIcon } from './Icons';

interface Props {
  state: AppState;
  updateSafetyTimer: (timer: AppState['safetyTimer']) => void;
}

export const SafetyCenter: React.FC<Props> = ({ state, updateSafetyTimer }) => {
  const [duration, setDuration] = useState(60);
  const [emergencyPhone, setEmergencyPhone] = useState(state.safetyTimer.emergencyContact);

  const startTimer = () => {
    const end = new Date();
    end.setMinutes(end.getMinutes() + duration);
    updateSafetyTimer({
      active: true,
      endTime: end.toISOString(),
      emergencyContact: emergencyPhone
    });
  };

  const cancelTimer = () => {
    updateSafetyTimer({
      active: false,
      endTime: null,
      emergencyContact: emergencyPhone
    });
  };

  const timeLeft = state.safetyTimer.endTime 
    ? Math.max(0, Math.floor((new Date(state.safetyTimer.endTime).getTime() - Date.now()) / 1000))
    : 0;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="p-4 space-y-6 animate-fadeIn">
      <header>
        <h2 className="text-2xl font-bold">Safety Center</h2>
        <p className="text-zinc-400 text-sm">Critical on-device safety tools.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass p-8 rounded-3xl border-2 border-red-500/20 text-center space-y-4">
          <div className="w-20 h-20 bg-red-500 rounded-full mx-auto flex items-center justify-center shadow-lg shadow-red-500/50 cursor-pointer active:scale-95 transition-transform">
            <AlertIcon className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-xl font-bold text-red-500 uppercase tracking-widest">PANIC ALERT</h3>
          <p className="text-zinc-400 text-xs px-4">Pressing this immediately broadcasts your last known GPS coordinates to your emergency buddy and local contacts.</p>
          <button className="w-full py-3 bg-red-500/10 text-red-500 border border-red-500/30 rounded-xl font-bold text-sm">
            Configure Emergency SMS
          </button>
        </div>

        <div className="glass p-8 rounded-3xl space-y-6 border border-zinc-800">
          <div className="flex items-center gap-3">
            <ShieldIcon className="w-6 h-6 text-indigo-400" />
            <h3 className="text-xl font-bold">Buddy Timer</h3>
          </div>
          
          {state.safetyTimer.active ? (
            <div className="text-center py-6 bg-zinc-900/50 rounded-2xl border border-indigo-500/30">
              <p className="text-xs text-zinc-400 mb-2 font-medium uppercase tracking-widest">SAFE-STATUS TIME REMAINING</p>
              <p className="text-5xl font-mono font-bold text-indigo-400">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </p>
              <div className="mt-8 space-y-3 px-4">
                <button 
                  onClick={cancelTimer}
                  className="w-full py-4 bg-green-600 text-white rounded-xl font-bold"
                >
                  I Am Safe (End Timer)
                </button>
                <button className="w-full py-3 bg-zinc-800 text-zinc-400 rounded-xl text-sm font-semibold">
                  Add +15 Minutes
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase">Emergency Contact Name/Alias</label>
                <input 
                  type="text"
                  placeholder="e.g. Security Buddy"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 outline-none"
                  value={emergencyPhone}
                  onChange={e => setEmergencyPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase">Timer Duration (Minutes)</label>
                <div className="flex gap-2">
                  {[30, 60, 120].map(m => (
                    <button 
                      key={m}
                      onClick={() => setDuration(m)}
                      className={`flex-1 py-3 rounded-xl border text-sm font-bold transition-colors ${
                        duration === m ? 'bg-indigo-600 border-indigo-500' : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>
              <button 
                onClick={startTimer}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/20"
              >
                Activate Shield Timer
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
