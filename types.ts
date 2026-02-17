
export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface Client {
  id: string;
  alias: string;
  phone?: string;
  notes: string;
  riskLevel: RiskLevel;
  verificationStatus: 'unverified' | 'vetted' | 'blacklisted';
  interactionCount: number;
  lastInteractionDate: string;
  referrals: string[];
  flags: string[];
}

export interface Session {
  id: string;
  clientId: string;
  date: string;
  duration: number; // minutes
  rate: number;
  serviceType: string;
  notes: string;
  location: 'incall' | 'outcall';
  isSafe: boolean;
  category?: string;
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
}

export interface HealthTest {
  id: string;
  date: string;
  type: string; 
  result: 'clear' | 'reactive' | 'pending';
  nextDue: string;
}

export interface Booking {
  id: string;
  clientId: string;
  start: string;
  end: string;
  status: 'confirmed' | 'pending' | 'cancelled';
}

export interface AppState {
  clients: Client[];
  sessions: Session[];
  transactions: Transaction[];
  healthTests: HealthTest[];
  bookings: Booking[];
  availability: string[]; // ISO date strings
  safetyTimer: {
    active: boolean;
    endTime: string | null;
    emergencyContact: string;
  };
  isLocked: boolean;
  pin: string | null;
}
