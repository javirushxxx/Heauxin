
import React, { useState } from 'react';
import { Client, RiskLevel, AppState } from '../types';
import { analyzeClientRisk } from '../services/geminiService';
import { UsersIcon, AlertIcon } from './Icons';

interface Props {
  state: AppState;
  addClient: (c: Client) => void;
}

export const ClientCRM: React.FC<Props> = ({ state, addClient }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [loadingRisk, setLoadingRisk] = useState(false);
  const [formData, setFormData] = useState({
    alias: '',
    phone: '',
    notes: '',
  });

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingRisk(true);
    
    // AI Risk Assessment
    const risk = await analyzeClientRisk(formData.notes, 0);

    const newClient: Client = {
      id: Date.now().toString(),
      alias: formData.alias,
      phone: formData.phone,
      notes: formData.notes,
      riskLevel: risk.riskLevel,
      verificationStatus: 'unverified',
      interactionCount: 0,
      lastInteractionDate: new Date().toISOString(),
      referrals: [],
      flags: risk.riskLevel === RiskLevel.HIGH || risk.riskLevel === RiskLevel.CRITICAL ? [risk.reason] : []
    };

    addClient(newClient);
    setFormData({ alias: '', phone: '', notes: '' });
    setShowAdd(false);
    setLoadingRisk(false);
  };

  return (
    <div className="p-4 space-y-6 animate-fadeIn">
      <header className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Client Directory</h2>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-sm font-semibold transition-colors"
        >
          {showAdd ? 'Cancel' : 'Add New Client'}
        </button>
      </header>

      {showAdd && (
        <div className="glass p-6 rounded-2xl animate-slideDown">
          <form onSubmit={handleAddClient} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">ALIAS / NAME</label>
                <input 
                  required
                  type="text" 
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-sm focus:border-indigo-500 outline-none"
                  value={formData.alias}
                  onChange={e => setFormData({ ...formData, alias: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">PHONE / CONTACT</label>
                <input 
                  type="text" 
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-sm focus:border-indigo-500 outline-none"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">INTERACTION NOTES (For AI Analysis)</label>
              <textarea 
                required
                rows={4}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-sm focus:border-indigo-500 outline-none"
                placeholder="Mention demeanor, payment method, requested services, or red flags..."
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
              ></textarea>
            </div>
            <button 
              disabled={loadingRisk}
              type="submit" 
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loadingRisk ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  AI Analyzing Risk Factors...
                </>
              ) : 'Securely Save Client'}
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.clients.map(client => (
          <div key={client.id} className="glass p-5 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${
                  client.riskLevel === RiskLevel.LOW ? 'bg-green-500/20 text-green-400' :
                  client.riskLevel === RiskLevel.MEDIUM ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'
                }`}>
                  <UsersIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-lg leading-tight">{client.alias}</h4>
                  <p className="text-xs text-zinc-500">{client.interactionCount} Sessions</p>
                </div>
              </div>
              <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                client.verificationStatus === 'vetted' ? 'bg-green-500/20 text-green-400' : 'bg-zinc-800 text-zinc-400'
              }`}>
                {client.verificationStatus}
              </div>
            </div>
            
            <p className="text-xs text-zinc-400 line-clamp-2 mb-4 italic">"{client.notes}"</p>
            
            {client.flags.length > 0 && (
              <div className="mb-4 p-2 bg-red-900/20 border border-red-500/30 rounded-lg flex items-start gap-2">
                <AlertIcon className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-[10px] text-red-300 leading-tight">{client.flags[0]}</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-zinc-800/50">
              <span className="text-[10px] text-zinc-500">Risk: {client.riskLevel}</span>
              <button className="text-[10px] text-indigo-400 font-bold hover:underline">View History</button>
            </div>
          </div>
        ))}
        {state.clients.length === 0 && !showAdd && (
          <div className="col-span-full py-12 text-center text-zinc-500 border-2 border-dashed border-zinc-800 rounded-2xl">
            No clients added yet.
          </div>
        )}
      </div>
    </div>
  );
};
