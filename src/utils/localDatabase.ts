import { 
  VehicleProfile, 
  MaintenanceRecord, 
  FuelLog, 
  VehicleDocument, 
  FiatPartItem 
} from '../types';
import { MediaFileMetadata } from '../types/driveBackup';
import { 
  getStoredVehicle, 
  saveVehicle, 
  getStoredHistory, 
  saveHistory, 
  getStoredFuelLogs, 
  saveFuelLogs, 
  getStoredDocuments, 
  saveDocuments 
} from './storage';

export interface EntityWithMetadata {
  uuid?: string;
  createdAt?: string;
  updatedAt?: string;
  syncStatus?: 'synced' | 'pending';
}

const PARTS_KEY = 'fiat500_custom_parts';
const MEDIA_KEY = 'fiat500_media_metadata';

// Simple UUID generator
export const generateUUID = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'fiat500-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 9);
};

// Ensure all items in array have metadata
export function ensureMetadata<T extends { id: string } & EntityWithMetadata>(items: T[]): T[] {
  const now = new Date().toISOString();
  return items.map(item => ({
    ...item,
    uuid: item.uuid || generateUUID(),
    createdAt: item.createdAt || now,
    updatedAt: item.updatedAt || now,
    syncStatus: item.syncStatus || 'pending'
  }));
}

// 1. Local Database DAO for Custom Parts Catalog
export const getStoredCustomParts = (): FiatPartItem[] => {
  const saved = localStorage.getItem(PARTS_KEY);
  if (!saved) return [];
  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
};

export const saveCustomParts = (parts: FiatPartItem[]) => {
  const metaParts = ensureMetadata(parts as any);
  localStorage.setItem(PARTS_KEY, JSON.stringify(metaParts));
};

// 2. Local Database DAO for Media File Metadata (Photos & Documents)
export const getStoredMediaMetadata = (): MediaFileMetadata[] => {
  const saved = localStorage.getItem(MEDIA_KEY);
  if (!saved) return [];
  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
};

export const saveMediaMetadata = (media: MediaFileMetadata[]) => {
  localStorage.setItem(MEDIA_KEY, JSON.stringify(media));
};

export const addMediaFile = (file: MediaFileMetadata) => {
  const media = getStoredMediaMetadata();
  const updated = [file, ...media];
  saveMediaMetadata(updated);
  return updated;
};

// 3. Mark all local records as synced
export const markAllRecordsSynced = () => {
  const now = new Date().toISOString();

  const vehicle = getStoredVehicle() as any;
  if (vehicle) {
    saveVehicle({ ...vehicle, syncStatus: 'synced', updatedAt: now });
  }

  const history = getStoredHistory() as any[];
  saveHistory(history.map(h => ({ ...h, syncStatus: 'synced', updatedAt: h.updatedAt || now })));

  const fuel = getStoredFuelLogs() as any[];
  saveFuelLogs(fuel.map(f => ({ ...f, syncStatus: 'synced', updatedAt: f.updatedAt || now })));

  const docs = getStoredDocuments() as any[];
  saveDocuments(docs.map(d => ({ ...d, syncStatus: 'synced', updatedAt: d.updatedAt || now })));
};
