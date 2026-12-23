import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Lock, 
  Unlock, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  Car, 
  Wrench, 
  Fuel, 
  ShieldCheck, 
  Calendar,
  Check,
  CheckSquare,
  Square
} from 'lucide-react';
import { 
  DriveFileVersion, 
  BackupManifest 
} from '../types/driveBackup';
import { 
  fetchBackupSnapshotManifest, 
  restoreFromBackupManifest 
} from '../utils/driveSyncEngine';

interface RestoreBackupModalProps {
  isOpen: boolean;
  version: DriveFileVersion | null;
  accessToken: string | null;
  onClose: () => void;
  onRestoreSuccess: () => void;
}

export const RestoreBackupModal: React.FC<RestoreBackupModalProps> = ({
  isOpen,
  version,
  accessToken,
  onClose,
  onRestoreSuccess,
}) => {
  const [passphrase, setPassphrase] = useState('');
  const [manifest, setManifest] = useState<BackupManifest | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Restore choices checklist
  const [restoreVehicle, setRestoreVehicle] = useState(true);
  const [restoreHistory, setRestoreHistory] = useState(true);
  const [restoreFuelLogs, setRestoreFuelLogs] = useState(true);
  const [restoreDocuments, setRestoreDocuments] = useState(true);
  const [restoreParts, setRestoreParts] = useState(true);
  const [restoreMedia, setRestoreMedia] = useState(true);

  // Confirmation dialog state
  const [isConfirmingRestore, setIsConfirmingRestore] = useState(false);

  if (!isOpen || !version) return null;

  const handleFetchManifest = async () => {
    if (!accessToken) {
      setErrorMessage('Sessão expirada. Faça login com sua Conta Google novamente.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const fetched = await fetchBackupSnapshotManifest(accessToken, version.id, passphrase);
      setManifest(fetched);
    } catch (err: any) {
      setErrorMessage(err.message || 'Erro ao carregar e descriptografar o arquivo de backup.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExecuteRestore = () => {
    if (!manifest) return;

    try {
      restoreFromBackupManifest(manifest, {
        restoreVehicle,
        restoreHistory,
        restoreFuelLogs,
        restoreDocuments,
        restoreParts,
        restoreMedia
      });

      setIsConfirmingRestore(false);
      onRestoreSuccess();
    } catch (err: any) {
      setErrorMessage(err.message || 'Erro ao restaurar os dados.');
    }
  };

  const formattedDate = new Date(version.createdTime).toLocaleString('pt-BR');
  const formattedSize = (version.sizeBytes / 1024).toFixed(1) + ' KB';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                Restauração de Backup
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Visualize os detalhes antes de aplicar a versão no dispositivo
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
        <div className="p-6 overflow-y-auto space-y-5 flex-grow">
          
          {/* Metadata Summary Card */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-emerald-500" />
                Data do Backup: {formattedDate}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                {version.snapshotType}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-zinc-600 dark:text-zinc-400 pt-1">
              <div>Tamanho: <strong className="text-zinc-900 dark:text-white">{formattedSize}</strong></div>
              <div>Versão App: <strong className="text-zinc-900 dark:text-white">v{version.appVersion}</strong></div>
              <div>Criptografado: <strong className="text-zinc-900 dark:text-white">{version.isEncrypted ? 'Sim (AES-256)' : 'Não'}</strong></div>
              <div>Registros: <strong className="text-zinc-900 dark:text-white">{Object.values(version.recordCounts).reduce((a, b) => a + b, 0)} itens</strong></div>
            </div>
          </div>

          {/* Error display */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Password Prompt if Encrypted */}
          {version.isEncrypted && !manifest && (
            <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 dark:bg-amber-500/10 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                <Lock className="w-4 h-4" />
                Backup Criptografado com Senha
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                Digite sua senha de criptografia para desbloquear e ler o conteúdo deste backup:
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Sua senha secreta..."
                  className="flex-1 px-3.5 py-2 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  onClick={handleFetchManifest}
                  disabled={isLoading || !passphrase}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>{isLoading ? 'Abrindo...' : 'Desbloquear'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Unencrypted Initial Action */}
          {!version.isEncrypted && !manifest && (
            <button
              onClick={handleFetchManifest}
              disabled={isLoading}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
            >
              <Download className={`w-4 h-4 ${isLoading ? 'animate-bounce' : ''}`} />
              <span>{isLoading ? 'Carregando detalhes do backup...' : 'Analisar e Preparar Restauração'}</span>
            </button>
          )}

          {/* Manifest Loaded & Restoration Checklist */}
          {manifest && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Selecione o que Deseja Restaurar:
                </h4>
                <button
                  onClick={() => {
                    const all = !(restoreVehicle && restoreHistory && restoreFuelLogs && restoreDocuments && restoreParts && restoreMedia);
                    setRestoreVehicle(all);
                    setRestoreHistory(all);
                    setRestoreFuelLogs(all);
                    setRestoreDocuments(all);
                    setRestoreParts(all);
                    setRestoreMedia(all);
                  }}
                  className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
                >
                  {restoreVehicle && restoreHistory ? 'Desmarcar Todos' : 'Marcar Todos'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { key: 'vehicle', state: restoreVehicle, set: setRestoreVehicle, label: 'Perfil do Veículo (Fiat 500)', count: manifest.counts.vehicle, icon: Car },
                  { key: 'history', state: restoreHistory, set: setRestoreHistory, label: 'Histórico de Manutenções', count: manifest.counts.maintenanceHistory, icon: Wrench },
                  { key: 'fuel', state: restoreFuelLogs, set: setRestoreFuelLogs, label: 'Registros de Abastecimento', count: manifest.counts.fuelLogs, icon: Fuel },
                  { key: 'docs', state: restoreDocuments, set: setRestoreDocuments, label: 'Documentos e Impostos', count: manifest.counts.documents, icon: FileText },
                  { key: 'parts', state: restoreParts, set: setRestoreParts, label: 'Catálogo de Peças Custom', count: manifest.counts.partsCatalog, icon: ShieldCheck },
                  { key: 'media', state: restoreMedia, set: setRestoreMedia, label: 'Fotos e Arquivos Anexos', count: manifest.counts.mediaFiles, icon: Download },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      onClick={() => item.set(!item.state)}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        item.state
                          ? 'border-emerald-500/50 bg-emerald-500/5 dark:bg-emerald-500/10'
                          : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="text-emerald-600 dark:text-emerald-400">
                          {item.state ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-zinc-400" />}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-zinc-900 dark:text-white block">
                            {item.label}
                          </span>
                          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
                            {item.count} registro(s)
                          </span>
                        </div>
                      </div>
                      <Icon className="w-4 h-4 text-zinc-400 shrink-0" />
                    </button>
                  );
                })}
              </div>

              {/* Confirm trigger button */}
              <button
                onClick={() => setIsConfirmingRestore(true)}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmar Restauração Selecionada</span>
              </button>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80 flex items-center justify-between text-xs text-zinc-500">
          <span>Google Drive Cloud Restore</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-lg text-xs font-semibold hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
        </div>

      </div>

      {/* Explicit User Confirmation Dialog prior to overwriting local database */}
      {isConfirmingRestore && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <Download className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Substituir dados locais do aplicativo?
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
                Você está prestes a restaurar a versão do backup do Google Drive de <strong className="text-zinc-800 dark:text-zinc-200">{formattedDate}</strong>. Os registros locais selecionados serão atualizados com as informações da nuvem.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setIsConfirmingRestore(false)}
                className="flex-1 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Voltar
              </button>
              <button
                onClick={handleExecuteRestore}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-md shadow-emerald-600/30 flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Sim, Restaurar</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
