import { 
  VehicleProfile, 
  MaintenanceRecord, 
  FuelLog, 
  VehicleDocument, 
  ExpenseRecord,
  MaintenancePlanItem
} from '../types';
import { 
  DEFAULT_VEHICLE, 
  OFFICIAL_MAINTENANCE_PLAN, 
  INITIAL_HISTORY, 
  INITIAL_FUEL_LOGS, 
  INITIAL_DOCUMENTS 
} from '../data/fiat500Data';

const VEHICLE_KEY = 'fiat500_vehicle_profile';
const HISTORY_KEY = 'fiat500_maintenance_history';
const FUEL_KEY = 'fiat500_fuel_logs';
const DOCS_KEY = 'fiat500_documents';
const CUSTOM_PLAN_KEY = 'fiat500_custom_plan';

export const getStoredVehicle = (): VehicleProfile => {
  const saved = localStorage.getItem(VEHICLE_KEY);
  if (!saved) return DEFAULT_VEHICLE;
  try {
    return JSON.parse(saved);
  } catch {
    return DEFAULT_VEHICLE;
  }
};

export const saveVehicle = (vehicle: VehicleProfile) => {
  localStorage.setItem(VEHICLE_KEY, JSON.stringify(vehicle));
};

export const getStoredHistory = (): MaintenanceRecord[] => {
  const saved = localStorage.getItem(HISTORY_KEY);
  if (!saved) return INITIAL_HISTORY;
  try {
    return JSON.parse(saved);
  } catch {
    return INITIAL_HISTORY;
  }
};

export const saveHistory = (records: MaintenanceRecord[]) => {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(records));
};

export const addHistoryRecord = (record: MaintenanceRecord) => {
  const history = getStoredHistory();
  const updated = [record, ...history];
  saveHistory(updated);
  return updated;
};

export const getStoredFuelLogs = (): FuelLog[] => {
  const saved = localStorage.getItem(FUEL_KEY);
  if (!saved) return INITIAL_FUEL_LOGS;
  try {
    return JSON.parse(saved);
  } catch {
    return INITIAL_FUEL_LOGS;
  }
};

export const saveFuelLogs = (logs: FuelLog[]) => {
  localStorage.setItem(FUEL_KEY, JSON.stringify(logs));
};

export const addFuelLog = (log: FuelLog) => {
  const logs = getStoredFuelLogs();
  const updated = [log, ...logs];
  saveFuelLogs(updated);
  return updated;
};

export const getStoredDocuments = (): VehicleDocument[] => {
  const saved = localStorage.getItem(DOCS_KEY);
  if (!saved) return INITIAL_DOCUMENTS;
  try {
    return JSON.parse(saved);
  } catch {
    return INITIAL_DOCUMENTS;
  }
};

export const saveDocuments = (docs: VehicleDocument[]) => {
  localStorage.setItem(DOCS_KEY, JSON.stringify(docs));
};

export const addDocument = (doc: VehicleDocument) => {
  const docs = getStoredDocuments();
  const updated = [doc, ...docs];
  saveDocuments(updated);
  return updated;
};

// Calculate Vehicle Health Percentage based on pending & critical maintenance
export const calculateVehicleHealth = (vehicle: VehicleProfile, history: MaintenanceRecord[]): { score: number; statusText: string } => {
  let score = 100;
  const plan = OFFICIAL_MAINTENANCE_PLAN;

  plan.forEach(item => {
    // Find last record for this plan item
    const lastRecord = history.find(h => h.planItemId === item.id || h.title.toLowerCase().includes(item.title.toLowerCase().slice(0, 10)));
    const lastKm = lastRecord ? lastRecord.km : 0;
    const interval = vehicle.isSevereUsage && item.severeIntervalKm ? item.severeIntervalKm : item.intervalKm;
    const nextKm = lastKm > 0 ? lastKm + interval : interval;
    const kmRemaining = nextKm - vehicle.currentKm;

    if (kmRemaining <= 0) {
      // Overdue
      score -= item.priority === 'Alta' ? 15 : item.priority === 'Média' ? 8 : 4;
    } else if (kmRemaining < 1500) {
      // Very close
      score -= item.priority === 'Alta' ? 6 : 3;
    }
  });

  score = Math.max(35, Math.min(100, Math.round(score)));

  let statusText = 'Excelente Estado';
  if (score < 60) statusText = 'Atenção Crítica';
  else if (score < 80) statusText = 'Revisão Recomendada';
  else if (score < 95) statusText = 'Bom Estado';

  return { score, statusText };
};

// Calculate Next Service Km
export const getNextServiceMilestone = (currentKm: number): number => {
  const intervals = [15000, 30000, 45000, 60000, 75000, 90000, 105000, 120000, 135000, 150000];
  const next = intervals.find(km => km > currentKm);
  if (next) return next;
  return Math.ceil(currentKm / 15000) * 15000;
};

// Calculate Financial Stats
export const calculateFinancials = (history: MaintenanceRecord[], fuelLogs: FuelLog[], docs: VehicleDocument[]) => {
  const maintenanceTotal = history.reduce((sum, h) => sum + h.totalCost, 0);
  const fuelTotal = fuelLogs.reduce((sum, f) => sum + f.totalCost, 0);
  const docsTotal = docs.filter(d => d.status === 'Pago').reduce((sum, d) => sum + d.amount, 0);

  const totalInvested = maintenanceTotal + fuelTotal + docsTotal;

  // Monthly average (estimated past 6 months)
  const monthlyAvg = Math.round(totalInvested / 6);
  const annualTotal = Math.round(totalInvested * 1.5);

  return {
    totalInvested,
    maintenanceTotal,
    fuelTotal,
    docsTotal,
    monthlyAvg,
    annualTotal
  };
};
