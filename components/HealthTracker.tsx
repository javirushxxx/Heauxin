
import React, { useState } from 'react';
import { HealthTest, AppState } from '../types';
import { HeartPulseIcon, AlertIcon } from './Icons';

interface Props {
  state: AppState;
  addHealthTest: (t: HealthTest) => void;
}

export const HealthTracker: React.FC<Props> = ({ state, addHealthTest }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({ date: new Date().toISOString().split('T')[0], type: 'Full Panel', result: 'clear' as any });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextDue = new Date(formData.date);
    nextDue.setMonth(nextDue.getMonth() + 3);
    addHealthTest({
      id: Date.now().toString(),
      date: formData.date,
      type: formData.type,
      result: formData.result,
      nextDue: nextDue.toISOString()
    });
    setShowAdd(false);
  };

  const nextDueTest = state.healthTests.length > 0 
    ? state.healthTests.reduce((prev, current) => (new Date(prev.nextDue) < new Date(current.nextDue)) ? prev : current)
    : null;

  return (
    <div className="p-4 space-y-6">
      <header className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Health & Testing</h2>
        <button onClick={() => setShowAdd(!showAdd)} className="px-4 py-2 bg-indigo-600 rounded-xl text-xs font-bold">
          + Record Test
        </button>
      </header>

      {nextDueTest && (
        <div className="glass p-6 rounded-2xl border border-rose-500/20 flex items-center gap-6">
          <div className="p-4 bg-rose-500/10 rounded-2xl text-rose-500">
            <HeartPulseIcon className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-rose-400 uppercase tracking-widest">Next Screening Due</h3>
            <p className="text-2xl font-bold">{new Date(nextDueTest.nextDue).toLocaleDateString()}</p>
            <p className="text-xs text-zinc-500">Based on 3-month optimal cycle.</p>
          </div>
        </div>
      )}

      {showAdd && (
        <form onSubmit={handleSubmit} className="glass p-6 rounded-2xl space-y-4 animate-slideDown">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase">Test Date</label>
              <input type="date" className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
            </div>
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase">Type</label>
              <input type="text" className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} required />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-zinc-500 uppercase">Result</label>
            <select className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm" value={formData.result} onChange={e => setFormData({...formData, result: e.target.value})}>
              <option value="clear">Clear / Negative</option>
              <option value="pending">Pending</option>
              <option value="reactive">Reactive / Positive</option>
            </select>
          </div>
          <button type="submit" className="w-full py-3 bg-indigo-600 rounded-xl font-bold text-sm">Save Record</button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.healthTests.map(t => (
          <div key={t.id} className="glass p-5 rounded-2xl border border-zinc-800/50">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="font-bold">{t.type}</h4>
                <p className="text-xs text-zinc-500">Tested: {new Date(t.date).toLocaleDateString()}</p>
              </div>
              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${t.result === 'clear' ? 'bg-green-500/20 text-green-400' : 'bg-rose-500/20 text-rose-400'}`}>
                {t.result}
              </span>
            </div>
            <div className="pt-4 border-t border-zinc-800/50 flex items-center justify-between">
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Next Due</span>
              <span className="text-[10px] text-zinc-400 font-mono">{new Date(t.nextDue).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
