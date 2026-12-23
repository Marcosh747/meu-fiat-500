// Google Drive API v3 helper for Meu Fiat 500 Cloud Backup & Versioning
import { DriveFileVersion, BackupCounts } from '../types/driveBackup';

const BACKUP_FOLDER_NAME = 'MeuFiat500_Backups';
const VERSIONS_FOLDER_NAME = 'Versions';
const MEDIA_FOLDER_NAME = 'Media';

// 1. Find or create the root backup folder on Google Drive
export const getOrCreateBackupFolder = async (accessToken: string): Promise<string> => {
  // Search for existing folder
  const query = encodeURIComponent(`name = '${BACKUP_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`);
  const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)`;

  const searchRes = await fetch(searchUrl, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (!searchRes.ok) {
    const errorText = await searchRes.text();
    throw new Error(`Falha ao buscar pasta no Google Drive (${searchRes.status}): ${errorText}`);
  }

  const searchData = await searchRes.json();
  if (searchData.files && searchData.files.length > 0) {
    return searchData.files[0].id;
  }

  // Create folder if doesn't exist
  const createUrl = 'https://www.googleapis.com/drive/v3/files';
  const createRes = await fetch(createUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: BACKUP_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
      description: 'Pasta de backups criptografados do aplicativo Meu Fiat 500'
    })
  });

  if (!createRes.ok) {
    throw new Error('Não foi possível criar a pasta de backup no Google Drive.');
  }

  const createData = await createRes.json();
  return createData.id;
};

// 2. Find or create subfolder (Versions or Media)
export const getOrCreateSubFolder = async (
  accessToken: string,
  parentId: string,
  folderName: string
): Promise<string> => {
  const query = encodeURIComponent(`name = '${folderName}' and '${parentId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`);
  const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)`;

  const searchRes = await fetch(searchUrl, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (searchRes.ok) {
    const searchData = await searchRes.json();
    if (searchData.files && searchData.files.length > 0) {
      return searchData.files[0].id;
    }
  }

  // Create subfolder
  const createUrl = 'https://www.googleapis.com/drive/v3/files';
  const createRes = await fetch(createUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: folderName,
      parents: [parentId],
      mimeType: 'application/vnd.google-apps.folder'
    })
  });

  if (!createRes.ok) {
    throw new Error(`Não foi possível criar a subpasta '${folderName}' no Google Drive.`);
  }

  const createData = await createRes.json();
  return createData.id;
};

// 3. Upload JSON Snapshot File to Drive
export const uploadBackupSnapshot = async (
  accessToken: string,
  folderId: string,
  fileName: string,
  jsonContent: string,
  appProperties: Record<string, string>
): Promise<string> => {
  const metadata = {
    name: fileName,
    parents: [folderId],
    mimeType: 'application/json',
    description: `Backup Fiat 500 - ${new Date().toLocaleString('pt-BR')}`,
    appProperties
  };

  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: application/json\r\n\r\n' +
    jsonContent +
    closeDelimiter;

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`
    },
    body: multipartRequestBody
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Erro ao enviar arquivo para o Google Drive (${response.status}): ${errText}`);
  }

  const data = await response.json();
  return data.id;
};

// 4. List all Backup Files in Versions Folder
export const listBackupVersions = async (
  accessToken: string,
  versionsFolderId: string
): Promise<DriveFileVersion[]> => {
  const query = encodeURIComponent(`'${versionsFolderId}' in parents and trashed = false`);
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,createdTime,size,appProperties)&orderBy=createdTime desc`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (!res.ok) {
    throw new Error('Falha ao listar backups no Google Drive.');
  }

  const data = await res.json();
  const files = data.files || [];

  return files.map((f: any) => {
    const props = f.appProperties || {};
    const defaultCounts: BackupCounts = {
      vehicle: 1,
      maintenanceHistory: parseInt(props.count_history || '0', 10),
      fuelLogs: parseInt(props.count_fuel || '0', 10),
      documents: parseInt(props.count_docs || '0', 10),
      partsCatalog: parseInt(props.count_parts || '0', 10),
      mediaFiles: parseInt(props.count_media || '0', 10)
    };

    return {
      id: f.id,
      name: f.name,
      createdTime: f.createdTime,
      sizeBytes: parseInt(f.size || '0', 10),
      snapshotType: (props.snapshot_type as any) || 'manual',
      appVersion: props.app_version || '1.0.0',
      recordCounts: defaultCounts,
      isEncrypted: props.encrypted === 'true'
    };
  });
};

// 5. Download content of a backup file
export const downloadBackupSnapshot = async (
  accessToken: string,
  fileId: string
): Promise<string> => {
  const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (!response.ok) {
    throw new Error(`Não foi possível baixar o backup do Google Drive (${response.status}).`);
  }

  return await response.text();
};

// 6. Delete a backup snapshot file
export const deleteBackupFileFromDrive = async (
  accessToken: string,
  fileId: string
): Promise<boolean> => {
  const url = `https://www.googleapis.com/drive/v3/files/${fileId}`;
  const response = await fetch(url, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (response.ok || response.status === 404 || response.status === 410) {
    return true;
  }
  return false;
};

// 7. Versioning Management: Keep last 7 daily, 4 weekly, 12 monthly versions
export const pruneOldVersionsOnDrive = async (
  accessToken: string,
  versionsFolderId: string
) => {
  try {
    const versions = await listBackupVersions(accessToken, versionsFolderId);

    const dailies = versions.filter(v => v.snapshotType === 'diario');
    const weeklies = versions.filter(v => v.snapshotType === 'semanal');
    const monthlies = versions.filter(v => v.snapshotType === 'mensal');

    // Keep top 7 daily
    if (dailies.length > 7) {
      const toDelete = dailies.slice(7);
      for (const d of toDelete) {
        await deleteBackupFileFromDrive(accessToken, d.id);
      }
    }

    // Keep top 4 weekly
    if (weeklies.length > 4) {
      const toDelete = weeklies.slice(4);
      for (const w of toDelete) {
        await deleteBackupFileFromDrive(accessToken, w.id);
      }
    }

    // Keep top 12 monthly
    if (monthlies.length > 12) {
      const toDelete = monthlies.slice(12);
      for (const m of toDelete) {
        await deleteBackupFileFromDrive(accessToken, m.id);
      }
    }
  } catch (err) {
    console.warn('Erro ao limpar versões antigas de backup:', err);
  }
};
