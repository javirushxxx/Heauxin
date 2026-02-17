
import React, { useState } from 'react';
import { AppState } from '../types';
import { processNLQuery } from '../services/geminiService';

interface Props {
  state: AppState;
}

export const SearchCenter: React.FC<Props> = ({ state }) => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    setLoading(true);
    // Remove sensitive IDs before sending to AI for context analysis if needed
    const context = {
      clients: state.clients.map(c => ({ alias: c.alias, notes: c.notes, risk: c.riskLevel })),
      sessions: state.sessions.map(s => ({ date: s.date, rate: s.rate, client: state.clients.find(cl => cl.id === s.clientId)?.alias }))
    };
    const res = await processNLQuery(query, context);
    setResult(res);
    setLoading(false);
  };

  return (
    <div className="p-4 space-y-6">
      <header>
        <h2 className="text-2xl font-bold">Encrypted Search</h2>
        <p className="text-zinc-400 text-sm">Query your vault using natural language.</p>
      </header>

      <form onSubmit={handleSearch} className="relative group">
        <input 
          autoFocus
          className="w-full bg-zinc-900 border-2 border-zinc-800 rounded-2xl px-6 py-4 text-lg outline-none focus:border-indigo-500 transition-all shadow-2xl"
          placeholder="e.g. Who tipped the most last month?"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <button 
          disabled={loading}
          className="absolute right-3 top-3 px-6 py-2 bg-indigo-600 rounded-xl font-bold text-sm disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Ask Sentinel'}
        </button>
      </form>

      {result && (
        <div className="glass p-8 rounded-3xl border border-indigo-500/30 animate-fadeIn bg-indigo-500/5">
          <p className="text-zinc-100 leading-relaxed whitespace-pre-wrap">{result}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {['Show risky clients', 'Total revenue this week', 'Last screening notes for J'].map(hint => (
          <button 
            key={hint} 
            onClick={() => { setQuery(hint); }}
            className="p-3 text-xs bg-zinc-900/50 border border-zinc-800 rounded-xl text-zinc-500 hover:text-zinc-300 transition-colors text-left"
          >
            "{hint}"
          </button>
        ))}
      </div>
    </div>
  );
};
