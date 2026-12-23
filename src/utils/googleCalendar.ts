import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User, 
  signOut 
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { 
  VehicleProfile, 
  MaintenanceRecord, 
  FuelLog, 
  VehicleDocument 
} from '../types';
import { OFFICIAL_MAINTENANCE_PLAN } from '../data/fiat500Data';
import { 
  calculateItemStatus, 
  calculateDocumentStatus, 
  calculateUsageMetrics 
} from './maintenanceEngine';

// Firebase initialization
const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);

export const CALENDAR_SCOPES = [
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.events'
];

const provider = new GoogleAuthProvider();
CALENDAR_SCOPES.forEach(scope => provider.addScope(scope));

let cachedAccessToken: string | null = null;
let isSigningIn = false;

// Sync settings interface
export interface CalendarSyncSettings {
  enabled: boolean;
  syncRevisions: boolean;
  syncIPVA: boolean;
  syncLicenciamento: boolean;
  syncSeguro: boolean;
  syncInspections: boolean;
  syncWorkshops: boolean;
  syncedEventIds: Record<string, string>; // itemId or docId -> googleCalendarEventId
  lastSyncTimestamp?: string;
}

const SETTINGS_KEY = 'fiat500_calendar_sync_settings';

export const DEFAULT_CALENDAR_SETTINGS: CalendarSyncSettings = {
  enabled: false,
  syncRevisions: true,
  syncIPVA: true,
  syncLicenciamento: true,
  syncSeguro: true,
  syncInspections: true,
  syncWorkshops: true,
  syncedEventIds: {}
};

export const getStoredCalendarSettings = (): CalendarSyncSettings => {
  const saved = localStorage.getItem(SETTINGS_KEY);
  if (!saved) return DEFAULT_CALENDAR_SETTINGS;
  try {
    return { ...DEFAULT_CALENDAR_SETTINGS, ...JSON.parse(saved) };
  } catch {
    return DEFAULT_CALENDAR_SETTINGS;
  }
};

export const saveCalendarSettings = (settings: CalendarSyncSettings) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

// Initialize auth state listener
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // Wait or request re-auth if token lost
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    
    if (!credential?.accessToken) {
      throw new Error('Não foi possível obter o token de acesso do Google Agenda.');
    }

    const token = credential.accessToken;
    cachedAccessToken = token;
    return { user: result.user, accessToken: token };
  } catch (error: any) {
    console.error('Google Sign-In Error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getCachedAccessToken = (): string | null => {
  return cachedAccessToken;
};

export const googleLogout = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};

// Google Calendar API Methods
export interface CalendarEventPayload {
  summary: string;
  description: string;
  location?: string;
  start: { date: string }; // YYYY-MM-DD
  end: { date: string };
  extendedProperties?: {
    private: Record<string, string>;
  };
}

// 1. Create or Update Event on Google Calendar
export const createOrUpdateCalendarEvent = async (
  accessToken: string,
  eventId: string | undefined,
  payload: CalendarEventPayload
): Promise<string> => {
  const url = eventId 
    ? `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`
    : `https://www.googleapis.com/calendar/v3/calendars/primary/events`;

  const method = eventId ? 'PUT' : 'POST';

  const response = await fetch(url, {
    method,
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erro na API do Google Agenda (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  return data.id as string;
};

// 2. Delete Event from Google Calendar (Requires User Confirmation prior to call in UI)
export const deleteCalendarEvent = async (
  accessToken: string,
  eventId: string
): Promise<boolean> => {
  if (!eventId) return false;

  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`;
  const response = await fetch(url, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });

  if (response.ok || response.status === 404 || response.status === 410) {
    return true;
  } else {
    console.warn(`Failed to delete event ${eventId}:`, await response.text());
    return false;
  }
};

// 3. Full Sync Execution
export const performFullCalendarSync = async (
  accessToken: string,
  vehicle: VehicleProfile,
  history: MaintenanceRecord[],
  fuelLogs: FuelLog[],
  documents: VehicleDocument[]
): Promise<{ success: boolean; syncedCount: number; errors: string[] }> => {
  const settings = getStoredCalendarSettings();
  if (!settings.enabled) {
    return { success: false, syncedCount: 0, errors: ['A sincronização com o Google Agenda está desativada nas configurações.'] };
  }

  const usage = calculateUsageMetrics(vehicle, history, fuelLogs);
  const newSyncedIds: Record<string, string> = { ...settings.syncedEventIds };
  let syncedCount = 0;
  const errors: string[] = [];

  // 1. Sync Maintenance Plan Items (Revisions)
  if (settings.syncRevisions) {
    for (const item of OFFICIAL_MAINTENANCE_PLAN) {
      const calc = calculateItemStatus(item, vehicle, history, usage);

      // Only sync if upcoming or attention or overdue
      const existingEventId = newSyncedIds[`item_${item.id}`];

      const summary = `🚗 [Fiat 500] ${item.title}`;
      const description = `🔧 MANUTENÇÃO PREVENTIVA FIAT 500
• Item: ${item.title}
• Categoria: ${item.category}
• Quilometragem Prevista: ${calc.nextKm.toLocaleString('pt-BR')} KM (Faltam ${calc.kmRemaining} KM)
• Data Estimada de Troca: ${calc.effectiveDueDate}
• Status Atual: ${calc.symbol} ${calc.status}
• Especificação Recomendada: ${item.recommendedSpecs || 'Consulte o manual'}
• Código Fiat: ${item.fiatPartCode || 'N/A'}
• Observação: ${item.notes || 'N/A'}

Gerado automaticamente pelo aplicativo Meu Fiat 500.`;

      const payload: CalendarEventPayload = {
        summary,
        description,
        location: 'Oficina / Centro Automotivo Fiat',
        start: { date: calc.effectiveDueDate },
        end: { date: calc.effectiveDueDate },
        extendedProperties: {
          private: {
            fiat500_source: 'meufiat500',
            fiat500_item_id: item.id
          }
        }
      };

      try {
        const createdId = await createOrUpdateCalendarEvent(accessToken, existingEventId, payload);
        newSyncedIds[`item_${item.id}`] = createdId;
        syncedCount++;
      } catch (err: any) {
        errors.push(`Erro ao sincronizar '${item.title}': ${err.message || err}`);
      }
    }
  }

  // 2. Sync Documents (IPVA, Licenciamento, Seguro, Inspeção)
  for (const doc of documents) {
    const isIPVA = doc.category === 'IPVA' && settings.syncIPVA;
    const isLicenciamento = doc.category === 'Licenciamento' && settings.syncLicenciamento;
    const isSeguro = doc.category === 'Seguro' && settings.syncSeguro;
    const isInspection = doc.category === 'Inspeção' && settings.syncInspections;

    if ((isIPVA || isLicenciamento || isSeguro || isInspection) && doc.status !== 'Pago') {
      const existingEventId = newSyncedIds[`doc_${doc.id}`];

      const summary = `📄 [Fiat 500] ${doc.title}`;
      const description = `DOCUMENTO DO VEÍCULO FIAT 500
• Título: ${doc.title}
• Categoria: ${doc.category}
• Data de Vencimento: ${doc.dueDate}
• Valor: R$ ${doc.amount.toFixed(2)}
• Status: ${doc.status}
• Observações: ${doc.notes || 'N/A'}

Gerado automaticamente pelo aplicativo Meu Fiat 500.`;

      const payload: CalendarEventPayload = {
        summary,
        description,
        start: { date: doc.dueDate },
        end: { date: doc.dueDate },
        extendedProperties: {
          private: {
            fiat500_source: 'meufiat500',
            fiat500_doc_id: doc.id
          }
        }
      };

      try {
        const createdId = await createOrUpdateCalendarEvent(accessToken, existingEventId, payload);
        newSyncedIds[`doc_${doc.id}`] = createdId;
        syncedCount++;
      } catch (err: any) {
        errors.push(`Erro ao sincronizar documento '${doc.title}': ${err.message || err}`);
      }
    }
  }

  // Save updated settings
  saveCalendarSettings({
    ...settings,
    syncedEventIds: newSyncedIds,
    lastSyncTimestamp: new Date().toISOString()
  });

  return {
    success: errors.length === 0,
    syncedCount,
    errors
  };
};
