import { 
  VehicleProfile, 
  MaintenanceRecord, 
  FuelLog, 
  VehicleDocument, 
  MaintenancePlanItem 
} from '../types';
import { OFFICIAL_MAINTENANCE_PLAN } from '../data/fiat500Data';

export type StatusLevel = 'Em Dia' | 'Próximo' | 'Atenção' | 'Vencida';

export interface UsageMetrics {
  dailyAvgKm: number;
  monthlyAvgKm: number;
  dataConfidence: 'Alta' | 'Média' | 'Estimada';
  sampleCount: number;
}

export interface CalculatedPlanItemStatus {
  item: MaintenancePlanItem;
  lastRecord: MaintenanceRecord | null;
  lastKm: number;
  lastDate: string; // YYYY-MM-DD
  intervalKm: number;
  intervalMonths: number;
  nextKm: number;
  kmRemaining: number;
  estimatedDaysByKm: number;
  targetDateByTime: string; // YYYY-MM-DD
  targetDateByKm: string; // YYYY-MM-DD
  effectiveDueDate: string; // YYYY-MM-DD (whichever comes first)
  daysRemaining: number;
  status: StatusLevel;
  symbol: '🟢' | '🟡' | '🟠' | '🔴';
  statusLabel: string;
  badgeClass: string;
}

export interface CalculatedDocumentStatus {
  doc: VehicleDocument;
  daysRemaining: number;
  status: StatusLevel;
  symbol: '🟢' | '🟡' | '🟠' | '🔴';
  statusLabel: string;
  badgeClass: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: string;
  type: 'maintenance' | 'document' | 'general';
  priority: StatusLevel;
  symbol: '🟢' | '🟡' | '🟠' | '🔴';
  kmRemaining?: number;
  daysRemaining?: number;
  dueDate: string;
  itemId?: string;
  docId?: string;
}

// 1. Calculate Daily & Monthly Average Usage automatically from history and fuel logs
export const calculateUsageMetrics = (
  vehicle: VehicleProfile,
  history: MaintenanceRecord[],
  fuelLogs: FuelLog[]
): UsageMetrics => {
  // Combine all km logs sorted by date
  const events: { date: string; km: number }[] = [];

  if (history && history.length > 0) {
    history.forEach(h => {
      if (h.date && h.km > 0) events.push({ date: h.date, km: h.km });
    });
  }

  if (fuelLogs && fuelLogs.length > 0) {
    fuelLogs.forEach(f => {
      if (f.date && f.km > 0) events.push({ date: f.date, km: f.km });
    });
  }

  events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (events.length >= 2) {
    const oldest = events[0];
    const newest = events[events.length - 1];

    const diffDays = Math.max(1, Math.round((new Date(newest.date).getTime() - new Date(oldest.date).getTime()) / (1000 * 60 * 60 * 24)));
    const diffKm = newest.km - oldest.km;

    if (diffDays >= 7 && diffKm > 0) {
      const dailyAvgKm = Math.round((diffKm / diffDays) * 10) / 10;
      const monthlyAvgKm = Math.round(dailyAvgKm * 30.4375);
      
      return {
        dailyAvgKm: Math.max(5, dailyAvgKm),
        monthlyAvgKm: Math.max(150, monthlyAvgKm),
        dataConfidence: diffDays > 30 ? 'Alta' : 'Média',
        sampleCount: events.length
      };
    }
  }

  // Fallback to vehicle's specified annual average or default ~1250 km/month (41 km/day)
  const annualKm = vehicle.annualAvgKm && vehicle.annualAvgKm > 0 ? vehicle.annualAvgKm : 15000;
  const monthlyAvgKm = Math.round(annualKm / 12);
  const dailyAvgKm = Math.round((monthlyAvgKm / 30.4375) * 10) / 10;

  return {
    dailyAvgKm,
    monthlyAvgKm,
    dataConfidence: 'Estimada',
    sampleCount: events.length
  };
};

// Format Date as YYYY-MM-DD
const formatDateStr = (d: Date): string => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

// Add months to date
const addMonthsToDate = (date: Date, months: number): Date => {
  const res = new Date(date);
  res.setMonth(res.getMonth() + months);
  return res;
};

// Add days to date
const addDaysToDate = (date: Date, days: number): Date => {
  const res = new Date(date);
  res.setDate(res.getDate() + Math.round(days));
  return res;
};

// 2. Calculate Status for a Maintenance Plan Item based on KM and Time (Whichever comes first)
export const calculateItemStatus = (
  item: MaintenancePlanItem,
  vehicle: VehicleProfile,
  history: MaintenanceRecord[],
  usage: UsageMetrics
): CalculatedPlanItemStatus => {
  const today = new Date();
  
  // Find last record in history for this plan item
  const lastRecord = history.find(h => 
    h.planItemId === item.id || 
    h.title.toLowerCase().includes(item.title.toLowerCase().slice(0, 10))
  ) || null;

  const lastKm = lastRecord ? lastRecord.km : 0;
  const lastDateStr = lastRecord ? lastRecord.date : `${vehicle.year}-01-01`;
  const lastDate = new Date(lastDateStr);

  const intervalKm = vehicle.isSevereUsage && item.severeIntervalKm ? item.severeIntervalKm : item.intervalKm;
  const intervalMonths = item.intervalMonths || 12;

  const nextKm = lastKm > 0 ? lastKm + intervalKm : intervalKm;
  const kmRemaining = nextKm - vehicle.currentKm;

  // Time-based target
  const targetDateByTime = addMonthsToDate(lastDate, intervalMonths);

  // KM-based estimated target
  const daysToNextKm = usage.dailyAvgKm > 0 ? kmRemaining / usage.dailyAvgKm : 365;
  const targetDateByKm = addDaysToDate(today, daysToNextKm);

  // Whichever comes first (earlier date)
  const effectiveDueDate = targetDateByTime.getTime() < targetDateByKm.getTime() ? targetDateByTime : targetDateByKm;

  const diffMs = effectiveDueDate.getTime() - today.getTime();
  const daysRemaining = Math.round(diffMs / (1000 * 60 * 60 * 24));

  // Determine status:
  // 🔴 Vencida: remaining km <= 0 OR days remaining <= 0
  // 🟠 Atenção: remaining km <= 500 OR days remaining <= 10
  // 🟡 Próxima: remaining km <= 1500 OR days remaining <= 30
  // 🟢 Em Dia: otherwise
  let status: StatusLevel = 'Em Dia';
  let symbol: '🟢' | '🟡' | '🟠' | '🔴' = '🟢';
  let statusLabel = 'Em dia';
  let badgeClass = 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-400';

  if (kmRemaining <= 0 || daysRemaining <= 0) {
    status = 'Vencida';
    symbol = '🔴';
    statusLabel = 'Vencida';
    badgeClass = 'bg-red-500/10 text-red-600 border-red-500/30 dark:bg-red-500/20 dark:text-red-400';
  } else if (kmRemaining <= 500 || daysRemaining <= 10) {
    status = 'Atenção';
    symbol = '🟠';
    statusLabel = 'Atenção urgente';
    badgeClass = 'bg-orange-500/10 text-orange-600 border-orange-500/30 dark:bg-orange-500/20 dark:text-orange-400';
  } else if (kmRemaining <= 1500 || daysRemaining <= 30) {
    status = 'Próximo';
    symbol = '🟡';
    statusLabel = 'Próxima';
    badgeClass = 'bg-amber-500/10 text-amber-600 border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-400';
  }

  return {
    item,
    lastRecord,
    lastKm,
    lastDate: lastDateStr,
    intervalKm,
    intervalMonths,
    nextKm,
    kmRemaining,
    estimatedDaysByKm: Math.round(daysToNextKm),
    targetDateByTime: formatDateStr(targetDateByTime),
    targetDateByKm: formatDateStr(targetDateByKm),
    effectiveDueDate: formatDateStr(effectiveDueDate),
    daysRemaining,
    status,
    symbol,
    statusLabel,
    badgeClass
  };
};

// 3. Calculate Status for Documents (IPVA, Licenciamento, Seguro, Inspeções)
export const calculateDocumentStatus = (doc: VehicleDocument): CalculatedDocumentStatus => {
  const today = new Date();
  const dueDate = new Date(doc.dueDate);
  const diffMs = dueDate.getTime() - today.getTime();
  const daysRemaining = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (doc.status === 'Pago') {
    return {
      doc,
      daysRemaining,
      status: 'Em Dia',
      symbol: '🟢',
      statusLabel: 'Pago',
      badgeClass: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-400'
    };
  }

  let status: StatusLevel = 'Em Dia';
  let symbol: '🟢' | '🟡' | '🟠' | '🔴' = '🟢';
  let statusLabel = 'Em dia';
  let badgeClass = 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-400';

  if (daysRemaining <= 0) {
    status = 'Vencida';
    symbol = '🔴';
    statusLabel = 'Vencido';
    badgeClass = 'bg-red-500/10 text-red-600 border-red-500/30 dark:bg-red-500/20 dark:text-red-400';
  } else if (daysRemaining <= 7) {
    status = 'Atenção';
    symbol = '🟠';
    statusLabel = 'Vence em breve';
    badgeClass = 'bg-orange-500/10 text-orange-600 border-orange-500/30 dark:bg-orange-500/20 dark:text-orange-400';
  } else if (daysRemaining <= 30) {
    status = 'Próximo';
    symbol = '🟡';
    statusLabel = 'A vencer';
    badgeClass = 'bg-amber-500/10 text-amber-600 border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-400';
  }

  return {
    doc,
    daysRemaining,
    status,
    symbol,
    statusLabel,
    badgeClass
  };
};

// 4. Internal Notification Engine
export const generateInternalNotifications = (
  vehicle: VehicleProfile,
  history: MaintenanceRecord[],
  fuelLogs: FuelLog[],
  documents: VehicleDocument[]
): AppNotification[] => {
  const usage = calculateUsageMetrics(vehicle, history, fuelLogs);
  const notifications: AppNotification[] = [];

  // Check Maintenance Plan Items
  OFFICIAL_MAINTENANCE_PLAN.forEach(item => {
    const calc = calculateItemStatus(item, vehicle, history, usage);

    if (calc.status !== 'Em Dia') {
      let message = '';
      if (calc.status === 'Vencida') {
        if (calc.kmRemaining <= 0) {
          message = `${item.title}: ultrapassou a revisão em ${Math.abs(calc.kmRemaining).toLocaleString('pt-BR')} km. Realize a manutenção o quanto antes!`;
        } else {
          message = `${item.title}: vencida há ${Math.abs(calc.daysRemaining)} dias.`;
        }
      } else if (calc.status === 'Atenção') {
        message = `${item.title}: trocar em ${calc.kmRemaining.toLocaleString('pt-BR')} km (previsão em ${calc.daysRemaining} dias).`;
      } else {
        message = `${item.title}: agendar manutenção para daqui a ${calc.kmRemaining.toLocaleString('pt-BR')} km (aprox. ${calc.daysRemaining} dias).`;
      }

      notifications.push({
        id: `notif-m-${item.id}`,
        title: item.title,
        message,
        category: item.category,
        type: 'maintenance',
        priority: calc.status,
        symbol: calc.symbol,
        kmRemaining: calc.kmRemaining,
        daysRemaining: calc.daysRemaining,
        dueDate: calc.effectiveDueDate,
        itemId: item.id
      });
    }
  });

  // Check Documents
  documents.forEach(doc => {
    if (doc.status !== 'Pago') {
      const calc = calculateDocumentStatus(doc);
      if (calc.status !== 'Em Dia') {
        let message = '';
        if (calc.daysRemaining <= 0) {
          message = `${doc.title}: documento vencido! Regularize para evitar multas.`;
        } else if (calc.daysRemaining === 1) {
          message = `${doc.title}: vence amanhã! Valor: R$ ${doc.amount.toFixed(2)}`;
        } else {
          message = `${doc.title}: vence em ${calc.daysRemaining} dias (${doc.dueDate}). Valor: R$ ${doc.amount.toFixed(2)}`;
        }

        notifications.push({
          id: `notif-doc-${doc.id}`,
          title: doc.title,
          message,
          category: 'Documentos & Taxas',
          type: 'document',
          priority: calc.status,
          symbol: calc.symbol,
          daysRemaining: calc.daysRemaining,
          dueDate: doc.dueDate,
          docId: doc.id
        });
      }
    }
  });

  // Sort by priority (Vencida -> Atenção -> Próxima) and days remaining
  const priorityOrder: Record<StatusLevel, number> = {
    'Vencida': 1,
    'Atenção': 2,
    'Próximo': 3,
    'Em Dia': 4
  };

  notifications.sort((a, b) => {
    const pDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (pDiff !== 0) return pDiff;
    return (a.daysRemaining || 0) - (b.daysRemaining || 0);
  });

  return notifications;
};
