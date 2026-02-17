
import React, { useState, useEffect } from 'react';
import { Transaction, AppState } from '../types';
import { forecastTaxes } from '../services/geminiService';
import { WalletIcon } from './Icons';

interface Props {
  state: AppState;
  addTransaction: (t: Transaction) => void;
}

export const FinanceTracker: React.FC<Props> = ({ state, addTransaction }) => {
  const [taxForecast, setTaxForecast] = useState<{estimate: number, reasoning: string} | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ amount: '', type: 'income' as 'income' | 'expense', category: 'Services', description: '' });

  useEffect(() => {
    if (state.transactions.length > 5) {
      setLoading(true);
      forecastTaxes(state.transactions).then(setTaxForecast).finally(() => setLoading(false));
    }
  }, [state.transactions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addTransaction({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      amount: parseFloat(formData.amount),
      type: formData.type,
      category: formData.category,
      description: formData.description
    });
    setFormData({ ...formData, amount: '', description: '' });
  };

  return (
    <div className="p-4 space-y-6">
      <header>
        <h2 className="text-2xl font-bold">Finance Tracker</h2>
        <p className="text-zinc-400 text-sm">Privacy-first income and expense ledger.</p>
      </header>

      {taxForecast && (
        <div className="glass p-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5">
          <h3 className="text-sm font-bold text-emerald-400 mb-2 uppercase tracking-widest">Quarterly Tax Forecast</h3>
          <p className="text-2xl font-bold mb-2">${taxForecast.estimate.toLocaleString()}</p>
          <p className="text-xs text-zinc-400 leading-relaxed">{taxForecast.reasoning}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass p-6 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="text-xs font-bold text-zinc-500 uppercase">Amount</label>
          <input type="number" step="0.01" className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required />
        </div>
        <div>
          <label className="text-xs font-bold text-zinc-500 uppercase">Type</label>
          <select className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as 'income'|'expense'})}>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-bold text-zinc-500 uppercase">Description</label>
          <input type="text" className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
        </div>
        <button type="submit" className="w-full py-2 bg-indigo-600 rounded-lg font-bold text-sm">Add Entry</button>
      </form>

      <div className="glass rounded-2xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-900/50 text-zinc-500 text-[10px] uppercase font-bold tracking-widest">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50">
            {state.transactions.map(t => (
              <tr key={t.id} className="hover:bg-zinc-800/20">
                <td className="px-4 py-3 text-zinc-400">{new Date(t.date).toLocaleDateString()}</td>
                <td className="px-4 py-3 font-medium">{t.description || 'No description'}</td>
                <td className="px-4 py-3"><span className="px-2 py-0.5 bg-zinc-800 rounded text-[10px]">{t.category}</span></td>
                <td className={`px-4 py-3 text-right font-mono font-bold ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                  {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
