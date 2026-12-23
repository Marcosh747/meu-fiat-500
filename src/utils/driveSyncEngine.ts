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
import { 
  getStoredCustomParts, 
  saveCustomParts, 
  getStoredMediaMetadata, 
  saveMediaMetadata,
  markAllRecordsSynced 
} from './localDatabase';
import { 
  encryptBackupData, 
  decryptBackupData, 
  calculateChecksum 
} from './cryptoEngine';
import { 
  getOrCreateBackupFolder, 
  getOrCreateSubFolder, 
  uploadBackupSnapshot, 
  listBackupVersions, 
  downloadBackupSnapshot, 
  pruneOldVersionsOnDrive 
} from './googleDrive';
import { 
  DriveBackupSettings, 
  BackupManifest, 
  BackupPayload, 
  DriveFileVersion 
} from '../types/driveBackup';

const BACKUP_SETTINGS_KEY = 'fiat500_drive_backup_settings';

export const DEFAULT_DRIVE_BACKUP_SETTINGS: DriveBackupSettings = {
  enabled: false,
  frequency: 'daily',
  encryptionEnabled: false,
  autoSyncMedia: true
};

export const getStoredDriveBackupSettings = (): DriveBackupSettings => {
  const saved = localStorage.getItem(BACKUP_SETTINGS_KEY);
  if (!saved) return DEFAULT_DRIVE_BACKUP_SETTINGS;
  try {
    return { ...DEFAULT_DRIVE_BACKUP_SETTINGS, ...JSON.parse(saved) };
  } catch {
    return DEFAULT_DRIVE_BACKUP_SETTINGS;
  }
};

export const saveDriveBackupSettings = (settings: DriveBackupSettings) => {
  localStorage.setItem(BACKUP_SETTINGS_KEY, JSON.stringify(settings));
};

// 1. Create a point-in-time Backup Manifest & Upload to Drive
export const performDriveBackup = async (
  accessToken: string,
  snapshotType: 'diario' | 'semanal' | 'mensal' | 'manual' = 'manual'
): Promise<{ success: boolean; fileId: string; manifest: BackupManifest }> => {
  const settings = getStoredDriveBackupSettings();

  const vehicle = getStoredVehicle();
  const history = getStoredHistory();
  const fuelLogs = getStoredFuelLogs();
  const documents = getStoredDocuments();
  const customParts = getStoredCustomParts();
  const mediaMetadata = getStoredMediaMetadata();

  const payload: BackupPayload = {
    vehicle,
    history,
    fuelLogs,
    documents,
    customParts,
    mediaMetadata,
    userPreferences: {
      theme: localStorage.getItem('cinquecento_theme') || 'dark'
    }
  };

  const payloadJson = JSON.stringify(payload);
  const checksum = await calculateChecksum(payloadJson);

  const manifest: BackupManifest = {
    id: `backup-${Date.now()}`,
    appVersion: '1.4.0',
    timestamp: new Date().toISOString(),
    deviceName: navigator.userAgent.includes('Mobile') ? 'Smartphone' : 'Navegador Web',
    snapshotType,
    encrypted: settings.encryptionEnabled && !!settings.encryptionPassphrase,
    checksum,
    counts: {
      vehicle: 1,
      maintenanceHistory: history.length,
      fuelLogs: fuelLogs.length,
      documents: documents.length,
      partsCatalog: customParts.length,
      mediaFiles: mediaMetadata.length
    }
  };

  let contentToUpload = payloadJson;

  if (manifest.encrypted && settings.encryptionPassphrase) {
    manifest.encryptedData = await encryptBackupData(payloadJson, settings.encryptionPassphrase);
  } else {
    manifest.payload = payload;
  }

  const finalJsonToUpload = JSON.stringify(manifest);

  // Drive upload structure
  const rootFolderId = await getOrCreateBackupFolder(accessToken);
  const versionsFolderId = await getOrCreateSubFolder(accessToken, rootFolderId, 'Versions');

  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const timeStr = `${now.getHours().toString().padStart(2, '0')}-${now.getMinutes().toString().padStart(2, '0')}`;
  const fileName = `fiat500_backup_${snapshotType}_${dateStr}_${timeStr}.json`;

  const appProperties = {
    app_version: manifest.appVersion,
    snapshot_type: manifest.snapshotType,
    encrypted: manifest.encrypted ? 'true' : 'false',
    count_history: String(history.length),
    count_fuel: String(fuelLogs.length),
    count_docs: String(documents.length),
    count_parts: String(customParts.length),
    count_media: String(mediaMetadata.length)
  };

  const fileId = await uploadBackupSnapshot(accessToken, versionsFolderId, fileName, finalJsonToUpload, appProperties);

  // Update local settings & mark local DB records synced
  markAllRecordsSynced();

  const updatedSettings: DriveBackupSettings = {
    ...settings,
    lastBackupTimestamp: manifest.timestamp,
    lastBackupFileId: fileId,
    lastBackupFileName: fileName
  };
  saveDriveBackupSettings(updatedSettings);

  // Trigger automatic pruning on Drive for daily/weekly/monthly limits
  pruneOldVersionsOnDrive(accessToken, versionsFolderId).catch(console.warn);

  return {
    success: true,
    fileId,
    manifest
  };
};

// 2. Load Snapshot File from Drive & Parse Manifest
export const fetchBackupSnapshotManifest = async (
  accessToken: string,
  fileId: string,
  passphrase?: string
): Promise<BackupManifest> => {
  const rawText = await downloadBackupSnapshot(accessToken, fileId);
  const manifest: BackupManifest = JSON.parse(rawText);

  if (manifest.encrypted) {
    if (!passphrase) {
      throw new Error('Este backup está criptografado. Digite a senha para abri-lo.');
    }
    if (!manifest.encryptedData) {
      throw new Error('Dados criptografados ausentes no arquivo de backup.');
    }
    const decryptedJson = await decryptBackupData(manifest.encryptedData, passphrase);
    manifest.payload = JSON.parse(decryptedJson);
  }

  return manifest;
};

// 3. Execute Restore Process (Complete or Partial)
export const restoreFromBackupManifest = (
  manifest: BackupManifest,
  options: {
    restoreVehicle?: boolean;
    restoreHistory?: boolean;
    restoreFuelLogs?: boolean;
    restoreDocuments?: boolean;
    restoreParts?: boolean;
    restoreMedia?: boolean;
  }
) => {
  if (!manifest.payload) {
    throw new Error('Conteúdo do backup inacessível. Certifique-se de descriptografá-lo primeiro.');
  }

  const p = manifest.payload;

  if (options.restoreVehicle && p.vehicle) {
    saveVehicle(p.vehicle);
  }

  if (options.restoreHistory && p.history) {
    saveHistory(p.history);
  }

  if (options.restoreFuelLogs && p.fuelLogs) {
    saveFuelLogs(p.fuelLogs);
  }

  if (options.restoreDocuments && p.documents) {
    saveDocuments(p.documents);
  }

  if (options.restoreParts && p.customParts) {
    saveCustomParts(p.customParts);
  }

  if (options.restoreMedia && p.mediaMetadata) {
    saveMediaMetadata(p.mediaMetadata);
  }
};
