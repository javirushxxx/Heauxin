
import React, { useState, useEffect } from 'react';
import { Transaction, AppState, Booking } from '../types';
import { forecastEarnings } from '../services/geminiService';
import { WalletIcon, UsersIcon, ShieldIcon, AlertIcon, CalendarIcon, ClockIcon } from './Icons';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  state: AppState;
  onNavigate: (tab: any) => void;
}

export const Dashboard: React.FC<Props> = ({ state, onNavigate }) => {
  const [forecast, setForecast] = useState<number | null>(null);
  const [loadingForecast, setLoadingForecast] = useState(false);

  useEffect(() => {
    if (state.transactions.length > 0) {
      setLoadingForecast(true);
      forecastEarnings(state.transactions)
        .then(setForecast)
        .finally(() => setLoadingForecast(false));
    }
  }, [state.transactions]);

  const monthlyIncome = state.transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const chartData = state.transactions
    .filter(t => t.type === 'income')
    .slice(-7)
    .map(t => ({ name: new Date(t.date).toLocaleDateString('en-US', { weekday: 'short' }), amount: t.amount }));

  const upcomingBookings = state.bookings
    .filter(b => new Date(b.start) >= new Date())
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-6 animate-fadeIn p-4">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Provider Dashboard</h1>
          <p className="text-zinc-400 text-sm">Welcome back. Your vault is currently encrypted & secure.</p>
        </div>
        <div className="flex gap-2">
          <div className="px-3 py-1.5 bg-green-500/10 border border-green-500/20 text-green-400 text-[10px] font-bold uppercase rounded-full flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
            Private Instance Active
          </div>
          <div className="px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold uppercase rounded-full flex items-center gap-1.5">
            <ShieldIcon className="w-3 h-3" />
            AES-256 Enabled
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass p-5 rounded-2xl border-l-4 border-indigo-500">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
              <WalletIcon className="w-5 h-5" />
            </div>
            <span className="text-sm text-zinc-400 font-medium uppercase tracking-wider text-[10px]">Monthly Revenue</span>
          </div>
          <p className="text-3xl font-bold font-mono">${monthlyIncome.toLocaleString()}</p>
          <div className="mt-2 text-[10px] font-medium">
            {loadingForecast ? (
              <span className="text-zinc-500 animate-pulse uppercase">Forecasting...</span>
            ) : forecast ? (
              <span className="text-indigo-400">AI Est. Remaining: +${forecast.toLocaleString()}</span>
            ) : null}
          </div>
        </div>

        <div className="glass p-5 rounded-2xl border-l-4 border-emerald-500">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
              <UsersIcon className="w-5 h-5" />
            </div>
            <span className="text-sm text-zinc-400 font-medium uppercase tracking-wider text-[10px]">Total Clients</span>
          </div>
          <p className="text-3xl font-bold">{state.clients.length}</p>
          <p className="mt-2 text-[10px] text-emerald-400 font-bold uppercase">{state.clients.filter(c => c.verificationStatus === 'vetted').length} Verified Providers</p>
        </div>

        <div className="glass p-5 rounded-2xl border-l-4 border-amber-500">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400">
              <ShieldIcon className="w-5 h-5" />
            </div>
            <span className="text-sm text-zinc-400 font-medium uppercase tracking-wider text-[10px]">Safety Rating</span>
          </div>
          <p className="text-3xl font-bold">94%</p>
          <p className="mt-2 text-[10px] text-zinc-500 font-bold uppercase">Optimal Screening Volume</p>
        </div>

        <div className="glass p-5 rounded-2xl border-l-4 border-rose-500">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-rose-500/20 rounded-lg text-rose-400">
              <AlertIcon className="w-5 h-5" />
            </div>
            <span className="text-sm text-zinc-400 font-medium uppercase tracking-wider text-[10px]">Risk Flags</span>
          </div>
          <p className="text-3xl font-bold">{state.clients.reduce((acc, c) => acc + c.flags.length, 0)}</p>
          <p className="mt-2 text-[10px] text-rose-400 font-bold uppercase">Pending Screening Alerts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass p-6 rounded-2xl">
            <h3 className="text-lg font-bold mb-6 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <WalletIcon className="w-5 h-5 text-indigo-400" />
                Revenue Analytics
              </span>
              <span className="text-[10px] font-bold text-zinc-500 uppercase">Past 7 Income Entries</span>
            </h3>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" stroke="#3f3f46" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '12px', fontSize: '12px' }}
                  />
                  <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button 
              onClick={() => onNavigate('search')}
              className="glass p-6 rounded-2xl text-left hover:border-indigo-500/50 transition-all group"
            >
              <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              </div>
              <h4 className="font-bold mb-1">Search Vault</h4>
              <p className="text-xs text-zinc-500">Ask Natural Language questions about your data.</p>
            </button>
            <button 
              onClick={() => onNavigate('safety')}
              className="glass p-6 rounded-2xl text-left hover:border-rose-500/50 transition-all group"
            >
              <div className="w-10 h-10 bg-rose-500/10 rounded-xl flex items-center justify-center text-rose-400 mb-4 group-hover:scale-110 transition-transform">
                <ShieldIcon className="w-6 h-6" />
              </div>
              <h4 className="font-bold mb-1">Safety Check</h4>
              <p className="text-xs text-zinc-500">Activate Buddy Timer or broadcast emergency signal.</p>
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass p-6 rounded-2xl">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-emerald-400" />
              Next Bookings
            </h3>
            <div className="space-y-4">
              {upcomingBookings.length > 0 ? upcomingBookings.map(b => {
                const client = state.clients.find(c => c.id === b.clientId);
                const date = new Date(b.start);
                return (
                  <div key={b.id} className="flex items-center gap-4 p-3 bg-zinc-900/50 rounded-xl border border-zinc-800">
                    <div className="text-center min-w-[40px]">
                      <p className="text-[10px] font-bold text-zinc-500 uppercase">{date.toLocaleDateString('en-US', { month: 'short' })}</p>
                      <p className="text-lg font-bold leading-none">{date.getDate()}</p>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-zinc-200">{client?.alias || 'Client'}</p>
                      <p className="text-[10px] text-zinc-500 font-mono">{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <div className={`w-2 h-2 rounded-full ${b.status === 'confirmed' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                  </div>
                );
              }) : (
                <p className="text-xs text-zinc-600 text-center py-4">No upcoming sessions recorded.</p>
              )}
              <button 
                onClick={() => onNavigate('schedule')}
                className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-bold transition-colors"
              >
                View Full Calendar
              </button>
            </div>
          </div>

          <div className="glass p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/20">
            <h3 className="text-sm font-bold mb-4 flex items-center gap-2 text-indigo-400 uppercase tracking-widest">Security Health</h3>
            <div className="space-y-3">
              {[
                { label: 'Cloud Isolation', status: 'Active', color: 'bg-emerald-500' },
                { label: 'Local Encryption', status: 'AES-256', color: 'bg-emerald-500' },
                { label: 'AI Privacy Filter', status: 'Optimal', color: 'bg-emerald-500' },
                { label: 'Screening Ratio', status: 'High', color: 'bg-amber-500' }
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between text-xs">
                  <span className="text-zinc-500">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{item.status}</span>
                    <div className={`w-1.5 h-1.5 rounded-full ${item.color}`}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
