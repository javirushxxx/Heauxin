
import React, { useState } from 'react';
import { Session, AppState } from '../types';
import { summarizeSessionTrends } from '../services/geminiService';
import { CalendarIcon, AlertIcon } from './Icons';

interface Props {
  state: AppState;
  addSession: (s: Session) => void;
}

export const SessionLog: React.FC<Props> = ({ state, addSession }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [summary, setSummary] = useState('');
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [formData, setFormData] = useState({
    clientId: '',
    rate: '',
    duration: '60',
    notes: '',
    location: 'incall' as 'incall' | 'outcall'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newSession: Session = {
      id: Date.now().toString(),
      clientId: formData.clientId,
      date: new Date().toISOString(),
      duration: parseInt(formData.duration),
      rate: parseFloat(formData.rate),
      serviceType: 'Standard',
      notes: formData.notes,
      location: formData.location,
      isSafe: true
    };
    addSession(newSession);
    setShowAdd(false);
  };

  const handleSummarize = async () => {
    setLoadingSummary(true);
    const res = await summarizeSessionTrends(state.sessions);
    setSummary(res);
    setLoadingSummary(false);
  };

  return (
    <div className="p-4 space-y-6">
      <header className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Session Logs</h2>
        <div className="flex gap-2">
          <button onClick={handleSummarize} className="px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl text-xs font-bold hover:bg-zinc-700 transition-colors">
            AI Summarize Trends
          </button>
          <button onClick={() => setShowAdd(!showAdd)} className="px-4 py-2 bg-indigo-600 rounded-xl text-xs font-bold">
            + Log Session
          </button>
        </div>
      </header>

      {summary && (
        <div className="glass p-4 rounded-2xl border border-indigo-500/30 text-xs text-indigo-300 animate-slideDown">
          <p className="font-bold mb-1 uppercase tracking-widest text-[10px]">AI Session Analysis</p>
          {summary}
        </div>
      )}

      {showAdd && (
        <form onSubmit={handleSubmit} className="glass p-6 rounded-2xl space-y-4 animate-slideDown">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-zinc-500 uppercase font-bold">Client</label>
              <select 
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm"
                value={formData.clientId}
                onChange={e => setFormData({...formData, clientId: e.target.value})}
                required
              >
                <option value="">Select Client</option>
                {state.clients.map(c => <option key={c.id} value={c.id}>{c.alias}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500 uppercase font-bold">Rate ($)</label>
              <input type="number" className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm" value={formData.rate} onChange={e => setFormData({...formData, rate: e.target.value})} required />
            </div>
          </div>
          <textarea 
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm" 
            placeholder="Session notes (AI will flag keywords)..."
            value={formData.notes}
            onChange={e => setFormData({...formData, notes: e.target.value})}
          />
          <button type="submit" className="w-full py-3 bg-indigo-600 rounded-xl font-bold text-sm">Save Log Entry</button>
        </form>
      )}

      <div className="space-y-3">
        {state.sessions.map(s => {
          const client = state.clients.find(c => c.id === s.clientId);
          return (
            <div key={s.id} className="glass p-4 rounded-xl flex items-center justify-between border border-zinc-800/50">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
                  <CalendarIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold">{client?.alias || 'Unknown Client'}</h4>
                  <p className="text-[10px] text-zinc-500">{new Date(s.date).toLocaleDateString()} • {s.duration}m • {s.location}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono font-bold text-emerald-400">${s.rate}</p>
                <p className="text-[10px] text-zinc-500">Secure Entry</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
