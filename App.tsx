
import React, { useState } from 'react';
import { useStore } from './store';
import { Dashboard } from './components/Dashboard';
import { ClientCRM } from './components/ClientCRM';
import { SafetyCenter } from './components/SafetyCenter';
import { SessionLog } from './components/SessionLog';
import { FinanceTracker } from './components/FinanceTracker';
import { HealthTracker } from './components/HealthTracker';
import { SearchCenter } from './components/SearchCenter';
import { ScheduleManager } from './components/ScheduleManager';
import { ShieldIcon, UsersIcon, WalletIcon, HeartPulseIcon, AlertIcon, CalendarIcon, ClockIcon } from './components/Icons';

type Tab = 'dash' | 'crm' | 'safety' | 'finance' | 'health' | 'sessions' | 'search' | 'schedule';

const App: React.FC = () => {
  const { state, addClient, addSession, addTransaction, addHealthTest, addBooking, updateSafetyTimer, unlock, lock, setPin } = useStore();
  const [activeTab, setActiveTab] = useState<Tab>('dash');
  const [pinInput, setPinInput] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.pin || pinInput === state.pin) {
      unlock();
      setPinInput('');
    } else {
      alert('Incorrect PIN');
      setPinInput('');
    }
  };

  const setupPin = (e: React.FormEvent) => {
    e.preventDefault();
    setPin(pinInput);
    unlock();
  };

  if (state.isLocked) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        <div className="w-full max-w-sm glass p-10 rounded-3xl text-center space-y-8 animate-fadeIn">
          <div className="flex justify-center">
            <div className="p-4 bg-indigo-500/10 rounded-full border border-indigo-500/30">
              <ShieldIcon className="w-12 h-12 text-indigo-500" />
            </div>
          </div>
          <header>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Sentinel Vault</h1>
            <p className="text-zinc-500 text-sm">Provider Privacy Standard v2.5</p>
          </header>

          <form onSubmit={state.pin ? handleUnlock : setupPin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">{state.pin ? 'Enter Vault PIN' : 'Initialize Vault PIN'}</label>
              <input 
                autoFocus
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-6 py-4 text-center text-4xl tracking-[1em] font-mono outline-none focus:border-indigo-500 transition-colors"
                value={pinInput}
                onChange={e => setPinInput(e.target.value)}
              />
            </div>
            <button 
              type="submit"
              className="w-full py-4 bg-white text-black rounded-2xl font-bold hover:bg-zinc-200 transition-colors"
            >
              {state.pin ? 'Access Encrypted Data' : 'Set PIN & Initialize'}
            </button>
          </form>

          <p className="text-[10px] text-zinc-600 leading-relaxed uppercase tracking-widest">
            Local device only. Zero data cloud sync. <br/> Hardware encryption active.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <nav className="fixed bottom-0 left-0 right-0 glass border-t border-zinc-800 z-50 md:top-0 md:bottom-auto md:border-b md:border-t-0">
        <div className="max-w-7xl mx-auto px-4">
          <ul className="flex justify-between items-center h-20 overflow-x-auto no-scrollbar gap-4">
            <NavItem active={activeTab === 'dash'} onClick={() => setActiveTab('dash')} icon={<ShieldIcon className="w-5 h-5" />} label="Home" />
            <NavItem active={activeTab === 'crm'} onClick={() => setActiveTab('crm')} icon={<UsersIcon className="w-5 h-5" />} label="Clients" />
            <NavItem active={activeTab === 'schedule'} onClick={() => setActiveTab('schedule')} icon={<ClockIcon className="w-5 h-5" />} label="Schedule" />
            <NavItem active={activeTab === 'sessions'} onClick={() => setActiveTab('sessions')} icon={<CalendarIcon className="w-5 h-5" />} label="Logs" />
            <NavItem active={activeTab === 'search'} onClick={() => setActiveTab('search')} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>} label="Search" />
            <NavItem active={activeTab === 'finance'} onClick={() => setActiveTab('finance')} icon={<WalletIcon className="w-5 h-5" />} label="Ledger" />
            <NavItem active={activeTab === 'health'} onClick={() => setActiveTab('health')} icon={<HeartPulseIcon className="w-5 h-5" />} label="Health" />
            <NavItem active={activeTab === 'safety'} onClick={() => setActiveTab('safety')} icon={<AlertIcon className="w-5 h-5" />} label="Safety" />
            <li className="hidden md:block pl-4">
              <button onClick={lock} className="p-2.5 bg-zinc-900 rounded-xl border border-zinc-800 text-zinc-400 hover:text-white transition-colors">
                <ShieldIcon className="w-5 h-5" />
              </button>
            </li>
          </ul>
        </div>
      </nav>

      <main className="flex-1 max-w-6xl mx-auto w-full pt-6 md:pt-24 pb-24 px-4 overflow-y-auto no-scrollbar">
        {activeTab === 'dash' && <Dashboard state={state} onNavigate={setActiveTab} />}
        {activeTab === 'crm' && <ClientCRM state={state} addClient={addClient} />}
        {activeTab === 'schedule' && <ScheduleManager state={state} addBooking={addBooking} />}
        {activeTab === 'sessions' && <SessionLog state={state} addSession={addSession} />}
        {activeTab === 'search' && <SearchCenter state={state} />}
        {activeTab === 'finance' && <FinanceTracker state={state} addTransaction={addTransaction} />}
        {activeTab === 'health' && <HealthTracker state={state} addHealthTest={addHealthTest} />}
        {activeTab === 'safety' && <SafetyCenter state={state} updateSafetyTimer={updateSafetyTimer} />}
      </main>

      <div className="md:hidden fixed bottom-24 right-6 z-50">
        <button onClick={() => setActiveTab('safety')} className="w-14 h-14 bg-red-600 rounded-full shadow-2xl shadow-red-600/40 flex items-center justify-center active:scale-90 transition-transform">
          <AlertIcon className="w-8 h-8 text-white" />
        </button>
      </div>
    </div>
  );
};

const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <li className="flex-shrink-0">
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-indigo-400 scale-105' : 'text-zinc-500 hover:text-zinc-300'}`}
    >
      {icon}
      <span className="text-[9px] font-bold uppercase tracking-widest">{label}</span>
    </button>
  </li>
);

export default App;
