import React, { useState, useEffect } from 'react';
import { 
  X, 
  Cloud, 
  CloudUpload, 
  Lock, 
  Unlock, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  LogOut, 
  Trash2, 
  Download, 
  RefreshCw, 
  Key, 
  Database,
  History,
  ShieldCheck,
  HardDrive
} from 'lucide-react';
import { User } from 'firebase/auth';
import { 
  googleSignIn, 
  googleLogout, 
  getCachedAccessToken 
} from '../utils/googleCalendar';
import { 
  getStoredDriveBackupSettings, 
  saveDriveBackupSettings, 
  performDriveBackup 
} from '../utils/driveSyncEngine';
import { 
  getOrCreateBackupFolder, 
  getOrCreateSubFolder, 
  listBackupVersions, 
  deleteBackupFileFromDrive 
} from '../utils/googleDrive';
import { 
  DriveBackupSettings, 
  DriveFileVersion 
} from '../types/driveBackup';
import { RestoreBackupModal } from './RestoreBackupModal';

interface DriveBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataRestored: () => void;
}

export const DriveBackupModal: React.FC<DriveBackupModalProps> = ({
  isOpen,
  onClose,
  onDataRestored
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(getCachedAccessToken());
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [settings, setSettings] = useState<DriveBackupSettings>(getStoredDriveBackupSettings);
  const [versions, setVersions] = useState<DriveFileVersion[]>([]);
  const [isLoadingVersions, setIsLoadingVersions] = useState(false);

  const [isBackingUp, setIsBackingUp] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Passphrase input field state
  const [passphraseInput, setPassphraseInput] = useState(settings.encryptionPassphrase || '');

  // Restoration modal target
  const [selectedVersionForRestore, setSelectedVersionForRestore] = useState<DriveFileVersion | null>(null);

  // Deletion confirmation dialog
  const [versionToDelete, setVersionToDelete] = useState<DriveFileVersion | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSettings(getStoredDriveBackupSettings());
      setAccessToken(getCachedAccessToken());
      if (getCachedAccessToken()) {
        loadDriveVersions();
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const loadDriveVersions = async () => {
    const token = getCachedAccessToken();
    if (!token) return;

    setIsLoadingVersions(true);
    try {
      const rootFolderId = await getOrCreateBackupFolder(token);
      const versionsFolderId = await getOrCreateSubFolder(token, rootFolderId, 'Versions');
      const list = await listBackupVersions(token, versionsFolderId);
      setVersions(list);
    } catch (err: any) {
      console.warn('Erro ao listar versões do Google Drive:', err);
    } finally {
      setIsLoadingVersions(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setStatusMsg(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        const updated = { ...settings, enabled: true };
        setSettings(updated);
        saveDriveBackupSettings(updated);
        setStatusMsg({ type: 'success', text: `Conectado com sucesso com a conta ${result.user.email}!` });
        loadDriveVersions();
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Falha na autenticação com o Google.' });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      await googleLogout();
      setUser(null);
      setAccessToken(null);
      const updated = { ...settings, enabled: false };
      setSettings(updated);
      saveDriveBackupSettings(updated);
      setStatusMsg({ type: 'info', text: 'Desconectado do Google Drive.' });
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleToggleSetting = (key: keyof DriveBackupSettings) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    saveDriveBackupSettings(updated);
  };

  const handleFrequencyChange = (freq: 'manual' | 'daily' | 'weekly') => {
    const updated = { ...settings, frequency: freq };
    setSettings(updated);
    saveDriveBackupSettings(updated);
  };

  const handleSavePassphrase = () => {
    const updated = { 
      ...settings, 
      encryptionEnabled: passphraseInput.trim().length > 0,
      encryptionPassphrase: passphraseInput.trim() 
    };
    setSettings(updated);
    saveDriveBackupSettings(updated);
    setStatusMsg({ type: 'success', text: 'Configurações de criptografia salvas com sucesso!' });
  };

  const handleCreateBackupNow = async () => {
    if (!accessToken) {
      setStatusMsg({ type: 'error', text: 'Você precisa fazer login na sua conta Google primeiro.' });
      return;
    }

    if (settings.encryptionEnabled && !settings.encryptionPassphrase) {
      setStatusMsg({ type: 'error', text: 'Defina uma senha de criptografia antes de criar o backup.' });
      return;
    }

    setIsBackingUp(true);
    setStatusMsg(null);

    try {
      const res = await performDriveBackup(accessToken, 'manual');
      if (res.success) {
        setSettings(getStoredDriveBackupSettings());
        setStatusMsg({ type: 'success', text: 'Backup em nuvem criado com sucesso no Google Drive!' });
        loadDriveVersions();
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Falha ao criar o backup no Google Drive.' });
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleConfirmDeleteVersion = async () => {
    if (!versionToDelete || !accessToken) return;

    setIsDeleting(true);
    try {
      const ok = await deleteBackupFileFromDrive(accessToken, versionToDelete.id);
      if (ok) {
        setStatusMsg({ type: 'success', text: 'Versão de backup excluída com sucesso do Google Drive.' });
        loadDriveVersions();
      } else {
        setStatusMsg({ type: 'error', text: 'Não foi possível excluir a versão do Google Drive.' });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Erro ao excluir versão.' });
    } finally {
      setIsDeleting(false);
      setVersionToDelete(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 dark:bg-blue-500/20 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                Backup em Nuvem (Google Drive)
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Sincronização 100% segura, incremental e criptografada
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-200/60 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-grow">
          
          {/* Status Message */}
          {statusMsg && (
            <div className={`p-4 rounded-xl border flex items-start gap-3 text-xs font-medium ${
              statusMsg.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                : statusMsg.type === 'error'
                ? 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
                : 'bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400'
            }`}>
              {statusMsg.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
              {statusMsg.type === 'error' && <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {/* Account Connection */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                Conta Google
                {accessToken ? (
                  <span className="flex items-center gap-1 text-[11px] text-emerald-500 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-md">
                    <CheckCircle2 className="w-3 h-3" /> Conectado
                  </span>
                ) : (
                  <span className="text-[11px] text-zinc-400 font-normal">Não autenticado</span>
                )}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                {user ? `Backup vinculado a: ${user.email}` : 'Conecte sua conta Google para salvar backups no seu próprio Drive.'}
              </p>
            </div>

            {!accessToken ? (
              <button
                onClick={handleGoogleLogin}
                disabled={isLoggingIn}
                className="w-full sm:w-auto px-4 py-2.5 bg-white text-zinc-800 dark:bg-zinc-800 dark:text-white border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-750 font-semibold text-xs rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                <span>{isLoggingIn ? 'Conectando...' : 'Entrar com o Google'}</span>
              </button>
            ) : (
              <button
                onClick={handleGoogleLogout}
                className="px-3.5 py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Desconectar</span>
              </button>
            )}
          </div>

          {/* Master Toggle & Frequency */}
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Backup Automático em Nuvem
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Salva histórico, fotos e gastos automaticamente no Google Drive
                </p>
              </div>

              <button
                onClick={() => handleToggleSetting('enabled')}
                className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                  settings.enabled ? 'bg-blue-600' : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    settings.enabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {settings.enabled && (
              <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Frequência de Backup:
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'manual', label: 'Manual' },
                    { id: 'daily', label: 'Diário Automático' },
                    { id: 'weekly', label: 'Semanal Automático' }
                  ].map((freq) => (
                    <button
                      key={freq.id}
                      onClick={() => handleFrequencyChange(freq.id as any)}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        settings.frequency === freq.id
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                          : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                      }`}
                    >
                      {freq.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Encryption Setup */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-500" />
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Criptografia AES-256 Ponta a Ponta
                </h4>
              </div>
              <span className="text-[10px] bg-amber-500/10 text-amber-600 border border-amber-500/20 font-semibold px-2 py-0.5 rounded-full uppercase">
                Segurança Máxima
              </span>
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Criptografa seus dados localmente no seu dispositivo antes do envio. Somente quem possui a senha poderá descriptografar e restaurar o backup.
            </p>

            <div className="flex gap-2 pt-1">
              <input
                type="password"
                value={passphraseInput}
                onChange={(e) => setPassphraseInput(e.target.value)}
                placeholder="Defina uma senha secreta para criptografia..."
                className="flex-1 px-3.5 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSavePassphrase}
                className="px-4 py-2 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-bold text-xs rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
              >
                Salvar Senha
              </button>
            </div>
          </div>

          {/* Trigger Backup Button */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-zinc-900 dark:text-white block">
                Último backup em nuvem:
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {settings.lastBackupTimestamp
                  ? new Date(settings.lastBackupTimestamp).toLocaleString('pt-BR')
                  : 'Nenhum backup realizado ainda'}
              </span>
            </div>

            <button
              onClick={handleCreateBackupNow}
              disabled={!accessToken || isBackingUp}
              className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                !accessToken || isBackingUp
                  ? 'bg-zinc-300 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/30 active:scale-95'
              }`}
            >
              <CloudUpload className={`w-4 h-4 ${isBackingUp ? 'animate-bounce' : ''}`} />
              <span>{isBackingUp ? 'Criando Backup...' : 'Criar Backup Agora'}</span>
            </button>
          </div>

          {/* Version History List */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                <History className="w-3.5 h-3.5 text-blue-500" />
                Histórico de Versões Guardadas no Drive ({versions.length})
              </h4>
              <button
                onClick={loadDriveVersions}
                disabled={!accessToken || isLoadingVersions}
                className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${isLoadingVersions ? 'animate-spin' : ''}`} />
                <span>Atualizar</span>
              </button>
            </div>

            {!accessToken ? (
              <div className="p-6 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl text-center text-xs text-zinc-400">
                Conecte sua Conta Google para visualizar as versões armazenadas.
              </div>
            ) : versions.length === 0 ? (
              <div className="p-6 border border-zinc-200 dark:border-zinc-800 rounded-xl text-center text-xs text-zinc-400">
                Nenhum backup encontrado na pasta do Google Drive. Clique em "Criar Backup Agora" acima.
              </div>
            ) : (
              <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-zinc-900">
                {versions.map((v) => (
                  <div key={v.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <strong className="text-zinc-900 dark:text-white font-bold">
                          {new Date(v.createdTime).toLocaleString('pt-BR')}
                        </strong>
                        <span className="text-[10px] font-bold px-2 py-0.2 rounded-full uppercase bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                          {v.snapshotType}
                        </span>
                        {v.isEncrypted && (
                          <span className="text-[10px] bg-amber-500/10 text-amber-600 border border-amber-500/20 px-1.5 py-0.2 rounded-md font-semibold flex items-center gap-0.5">
                            <Lock className="w-2.5 h-2.5" /> AES-256
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Tamanho: {(v.sizeBytes / 1024).toFixed(1)} KB • {v.recordCounts.maintenanceHistory} manutenções, {v.recordCounts.fuelLogs} abastecimentos, {v.recordCounts.documents} documentos
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setSelectedVersionForRestore(v)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Restaurar</span>
                      </button>
                      <button
                        onClick={() => setVersionToDelete(v)}
                        className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                        title="Excluir esta versão do Google Drive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80 flex items-center justify-between text-xs text-zinc-500">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Dados permanecem exclusivamente no seu dispositivo e no seu Google Drive
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Concluído
          </button>
        </div>

      </div>

      {/* Restore Modal Child */}
      <RestoreBackupModal
        isOpen={!!selectedVersionForRestore}
        version={selectedVersionForRestore}
        accessToken={accessToken}
        onClose={() => setSelectedVersionForRestore(null)}
        onRestoreSuccess={() => {
          setSelectedVersionForRestore(null);
          setStatusMsg({ type: 'success', text: 'Dados restaurados do Google Drive com sucesso!' });
          onDataRestored();
        }}
      />

      {/* Destructive Delete Confirmation Modal */}
      {versionToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Excluir versão de backup do Google Drive?
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
                Tem certeza que deseja apagar o backup de <strong className="text-zinc-800 dark:text-zinc-200">{new Date(versionToDelete.createdTime).toLocaleString('pt-BR')}</strong>? Esta versão será removida do seu Google Drive.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setVersionToDelete(null)}
                disabled={isDeleting}
                className="flex-1 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDeleteVersion}
                disabled={isDeleting}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-md shadow-red-600/30 flex items-center justify-center gap-1.5"
              >
                {isDeleting ? 'Excluindo...' : 'Confirmar Exclusão'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
