import { 
  VehicleProfile, 
  MaintenanceRecord, 
  FuelLog, 
  VehicleDocument, 
  FiatPartItem 
} from './index';

export type BackupFrequency = 'manual' | 'daily' | 'weekly';

export interface DriveBackupSettings {
  enabled: boolean;
  frequency: BackupFrequency;
  encryptionEnabled: boolean;
  encryptionPassphrase?: string;
  autoSyncMedia: boolean;
  lastBackupTimestamp?: string;
  lastBackupFileId?: string;
  lastBackupFileName?: string;
}

export interface MediaFileMetadata {
  id: string;
  name: string;
  type: 'photo' | 'document' | 'invoice';
  localPath?: string; // base64 or blob url
  driveFileId?: string;
  date: string;
  sizeBytes: number;
  hash: string;
}

export interface BackupCounts {
  vehicle: number;
  maintenanceHistory: number;
  fuelLogs: number;
  documents: number;
  partsCatalog: number;
  mediaFiles: number;
}

export interface BackupPayload {
  vehicle: VehicleProfile;
  history: MaintenanceRecord[];
  fuelLogs: FuelLog[];
  documents: VehicleDocument[];
  customParts?: FiatPartItem[];
  mediaMetadata?: MediaFileMetadata[];
  userPreferences?: Record<string, any>;
}

export interface BackupManifest {
  id: string; // UUID
  appVersion: string;
  timestamp: string; // ISO String
  deviceName: string;
  snapshotType: 'diario' | 'semanal' | 'mensal' | 'manual';
  encrypted: boolean;
  checksum: string;
  counts: BackupCounts;
  payload?: BackupPayload; // present if unencrypted or after decryption
  encryptedData?: string; // base64 string if encrypted
}

export interface DriveFileVersion {
  id: string; // Drive File ID
  name: string;
  createdTime: string;
  sizeBytes: number;
  snapshotType: 'diario' | 'semanal' | 'mensal' | 'manual';
  appVersion: string;
  recordCounts: BackupCounts;
  isEncrypted: boolean;
}
