
import { useState, useEffect } from 'react';
import { AppState, Client, Session, Transaction, HealthTest, Booking } from './types';

const STORAGE_KEY = 'sentinel_vault_data';

const initialState: AppState = {
  clients: [],
  sessions: [],
  transactions: [],
  healthTests: [],
  bookings: [],
  availability: [],
  safetyTimer: {
    active: false,
    endTime: null,
    emergencyContact: ''
  },
  isLocked: true,
  pin: null
};

export function useStore() {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialState;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const addClient = (client: Client) => {
    setState(prev => ({ ...prev, clients: [client, ...prev.clients] }));
  };

  const addSession = (session: Session) => {
    setState(prev => ({ 
      ...prev, 
      sessions: [session, ...prev.sessions],
      clients: prev.clients.map(c => c.id === session.clientId ? { ...c, interactionCount: c.interactionCount + 1, lastInteractionDate: session.date } : c)
    }));
  };

  const addTransaction = (transaction: Transaction) => {
    setState(prev => ({ ...prev, transactions: [transaction, ...prev.transactions] }));
  };

  const addHealthTest = (test: HealthTest) => {
    setState(prev => ({ ...prev, healthTests: [test, ...prev.healthTests] }));
  };

  const addBooking = (booking: Booking) => {
    setState(prev => ({ ...prev, bookings: [booking, ...prev.bookings] }));
  };

  const updateSafetyTimer = (timer: AppState['safetyTimer']) => {
    setState(prev => ({ ...prev, safetyTimer: timer }));
  };

  const unlock = () => setState(prev => ({ ...prev, isLocked: false }));
  const lock = () => setState(prev => ({ ...prev, isLocked: true }));
  const setPin = (pin: string) => setState(prev => ({ ...prev, pin }));

  return {
    state,
    addClient,
    addSession,
    addTransaction,
    addHealthTest,
    addBooking,
    updateSafetyTimer,
    unlock,
    lock,
    setPin
  };
}
