
import React, { useState } from 'react';
import { Booking, AppState } from '../types';
import { suggestScheduling } from '../services/geminiService';
import { CalendarIcon, ClockIcon, PlusIcon } from './Icons';

interface Props {
  state: AppState;
  addBooking: (b: Booking) => void;
}

export const ScheduleManager: React.FC<Props> = ({ state, addBooking }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [formData, setFormData] = useState({
    clientId: '',
    start: '',
    end: '',
    status: 'confirmed' as 'confirmed' | 'pending' | 'cancelled'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newBooking: Booking = {
      id: Date.now().toString(),
      clientId: formData.clientId,
      start: formData.start,
      end: formData.end,
      status: formData.status
    };
    addBooking(newBooking);
    setShowAdd(false);
    setFormData({ clientId: '', start: '', end: '', status: 'confirmed' });
  };

  const handleGetSuggestion = async () => {
    setLoadingAI(true);
    try {
      const res = await suggestScheduling(state.bookings, state.availability);
      setAiSuggestion(res);
    } catch (err) {
      setAiSuggestion("Could not generate suggestions at this time.");
    } finally {
      setLoadingAI(false);
    }
  };

  const sortedBookings = [...state.bookings].sort((a, b) => 
    new Date(a.start).getTime() - new Date(b.start).getTime()
  );

  return (
    <div className="p-4 space-y-6 animate-fadeIn">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Upcoming Schedule</h2>
          <p className="text-zinc-400 text-sm">Manage your future workload and availability.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleGetSuggestion}
            disabled={loadingAI}
            className="px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl text-xs font-bold hover:bg-zinc-700 transition-colors flex items-center gap-2"
          >
            {loadingAI ? 'Thinking...' : 'AI Optimization'}
          </button>
          <button 
            onClick={() => setShowAdd(!showAdd)} 
            className="px-4 py-2 bg-indigo-600 rounded-xl text-xs font-bold flex items-center gap-1"
          >
            <PlusIcon className="w-3.5 h-3.5" /> Book Client
          </button>
        </div>
      </header>

      {aiSuggestion && (
        <div className="glass p-5 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 animate-slideDown">
          <div className="flex items-center gap-2 mb-2 text-indigo-400">
            <ClockIcon className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Sentinel Scheduler Insight</span>
          </div>
          <p className="text-xs text-indigo-100 leading-relaxed">{aiSuggestion}</p>
          <button onClick={() => setAiSuggestion('')} className="mt-3 text-[10px] font-bold text-zinc-500 hover:text-white uppercase">Dismiss</button>
        </div>
      )}

      {showAdd && (
        <form onSubmit={handleSubmit} className="glass p-6 rounded-2xl space-y-4 animate-slideDown">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-zinc-500 uppercase font-bold">Select Client</label>
              <select 
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-sm"
                value={formData.clientId}
                onChange={e => setFormData({...formData, clientId: e.target.value})}
                required
              >
                <option value="">-- Choose Client --</option>
                {state.clients.map(c => <option key={c.id} value={c.id}>{c.alias}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500 uppercase font-bold">Status</label>
              <select 
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-sm"
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value as any})}
              >
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500 uppercase font-bold">Start Time</label>
              <input 
                type="datetime-local" 
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-sm" 
                value={formData.start} 
                onChange={e => setFormData({...formData, start: e.target.value})} 
                required 
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 uppercase font-bold">End Time (Optional)</label>
              <input 
                type="datetime-local" 
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-sm" 
                value={formData.end} 
                onChange={e => setFormData({...formData, end: e.target.value})} 
              />
            </div>
          </div>
          <button type="submit" className="w-full py-3 bg-indigo-600 rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/20">Confirm Booking</button>
        </form>
      )}

      <div className="space-y-3">
        {sortedBookings.length > 0 ? sortedBookings.map(b => {
          const client = state.clients.find(c => c.id === b.clientId);
          const startDate = new Date(b.start);
          const isToday = startDate.toDateString() === new Date().toDateString();
          
          return (
            <div key={b.id} className={`glass p-4 rounded-2xl flex items-center justify-between border ${isToday ? 'border-indigo-500/40 bg-indigo-500/5' : 'border-zinc-800/50 hover:border-zinc-700'}`}>
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-xl ${isToday ? 'bg-indigo-500 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
                  <CalendarIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold">{client?.alias || 'Unknown Client'}</h4>
                    {isToday && <span className="px-1.5 py-0.5 bg-indigo-500 text-[8px] font-bold uppercase rounded">Today</span>}
                  </div>
                  <p className="text-[10px] text-zinc-500">
                    {startDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} @ {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                  b.status === 'confirmed' ? 'bg-green-500/20 text-green-400' : 
                  b.status === 'pending' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'
                }`}>
                  {b.status}
                </span>
                <button className="text-[9px] text-zinc-500 hover:text-white uppercase font-bold">Edit</button>
              </div>
            </div>
          );
        }) : (
          <div className="py-12 text-center text-zinc-600 border-2 border-dashed border-zinc-900 rounded-3xl">
            <CalendarIcon className="w-8 h-8 mx-auto mb-3 opacity-20" />
            <p className="text-sm">No upcoming bookings scheduled.</p>
          </div>
        )}
      </div>
    </div>
  );
};
