import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calendar, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  LogOut, 
  Sliders, 
  Check, 
  Trash2, 
  ExternalLink,
  ShieldCheck,
  CheckSquare,
  Square
} from 'lucide-react';
import { User } from 'firebase/auth';
import { 
  googleSignIn, 
  googleLogout, 
  getCachedAccessToken, 
  getStoredCalendarSettings, 
  saveCalendarSettings, 
  performFullCalendarSync, 
  deleteCalendarEvent,
  CalendarSyncSettings 
} from '../utils/googleCalendar';
import { 
  VehicleProfile, 
  MaintenanceRecord, 
  FuelLog, 
  VehicleDocument 
} from '../types';

interface GoogleCalendarModalProps {
  isOpen: boolean;
  vehicle: VehicleProfile;
  history: MaintenanceRecord[];
  fuelLogs: FuelLog[];
  documents: VehicleDocument[];
  onClose: () => void;
}

export const GoogleCalendarModal: React.FC<GoogleCalendarModalProps> = ({
  isOpen,
  vehicle,
  history,
  fuelLogs,
  documents,
  onClose
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(getCachedAccessToken());
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const [settings, setSettings] = useState<CalendarSyncSettings>(getStoredCalendarSettings);

  // Deletion confirmation dialog state
  const [itemToDelete, setItemToDelete] = useState<{ key: string; eventId: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setSettings(getStoredCalendarSettings());
    setAccessToken(getCachedAccessToken());
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setSyncStatusMsg(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        const updatedSettings = { ...settings, enabled: true };
        setSettings(updatedSettings);
        saveCalendarSettings(updatedSettings);
        setSyncStatusMsg({ type: 'success', text: `Conectado com sucesso como ${result.user.email}!` });
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setSyncStatusMsg({ type: 'error', text: err.message || 'Falha ao autenticar com o Google.' });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      await googleLogout();
      setUser(null);
      setAccessToken(null);
      const updatedSettings = { ...settings, enabled: false };
      setSettings(updatedSettings);
      saveCalendarSettings(updatedSettings);
      setSyncStatusMsg({ type: 'info', text: 'Desconectado do Google Agenda.' });
    } catch (err: any) {
      console.error('Logout error:', err);
    }
  };

  const handleToggleSetting = (key: keyof CalendarSyncSettings) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    saveCalendarSettings(updated);
  };

  const handleSyncNow = async () => {
    if (!accessToken) {
      setSyncStatusMsg({ type: 'error', text: 'Você precisa fazer login com sua Conta Google primeiro.' });
      return;
    }

    setIsSyncing(true);
    setSyncStatusMsg(null);

    try {
      const res = await performFullCalendarSync(accessToken, vehicle, history, fuelLogs, documents);
      setSettings(getStoredCalendarSettings());

      if (res.success) {
        setSyncStatusMsg({ 
          type: 'success', 
          text: `Sincronização concluída com sucesso! ${res.syncedCount} evento(s) atualizado(s) no seu Google Agenda.` 
        });
      } else {
        setSyncStatusMsg({ 
          type: 'error', 
          text: `Sincronização parcial com erros: ${res.errors.join('; ')}` 
        });
      }
    } catch (err: any) {
      setSyncStatusMsg({ type: 'error', text: err.message || 'Erro ao sincronizar com o Google Agenda.' });
    } finally {
      setIsSyncing(false);
    }
  };

  // Delete event with user confirmation dialog
  const handleConfirmDeleteEvent = async () => {
    if (!itemToDelete || !accessToken) return;

    setIsDeleting(true);
    try {
      const success = await deleteCalendarEvent(accessToken, itemToDelete.eventId);
      if (success) {
        const updatedSyncedIds = { ...settings.syncedEventIds };
        delete updatedSyncedIds[itemToDelete.key];
        const updatedSettings = { ...settings, syncedEventIds: updatedSyncedIds };
        setSettings(updatedSettings);
        saveCalendarSettings(updatedSettings);
        setSyncStatusMsg({ type: 'success', text: `Evento '${itemToDelete.name}' removido com sucesso do Google Agenda.` });
      } else {
        setSyncStatusMsg({ type: 'error', text: 'Não foi possível remover o evento do Google Agenda.' });
      }
    } catch (err: any) {
      setSyncStatusMsg({ type: 'error', text: err.message || 'Erro ao remover evento.' });
    } finally {
      setIsDeleting(false);
      setItemToDelete(null);
    }
  };

  const syncedCount = Object.keys(settings.syncedEventIds).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                Sincronização com Google Agenda
                <span className="text-[10px] bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 font-semibold px-2 py-0.5 rounded-full uppercase">
                  Opcional
                </span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Sincronize prazos e revisões do Fiat 500 diretamente no seu calendário
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-200/60 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-grow">
          
          {/* Status banner */}
          {syncStatusMsg && (
            <div className={`p-4 rounded-xl border flex items-start gap-3 text-xs font-medium ${
              syncStatusMsg.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                : syncStatusMsg.type === 'error'
                ? 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
                : 'bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400'
            }`}>
              {syncStatusMsg.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
              {syncStatusMsg.type === 'error' && <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
              <span>{syncStatusMsg.text}</span>
            </div>
          )}

          {/* Account connection section */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                Conexão Google
                {accessToken ? (
                  <span className="flex items-center gap-1 text-[11px] text-emerald-500 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-md">
                    <Check className="w-3 h-3" /> Conectado
                  </span>
                ) : (
                  <span className="text-[11px] text-zinc-400 font-normal">Não conectado</span>
                )}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                {user ? `Conectado como: ${user.email}` : 'Faça login com sua conta Google para enviar eventos ao seu Google Agenda.'}
              </p>
            </div>

            {!accessToken ? (
              /* Official Google Material Sign-In Button format */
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

          {/* Master Enable/Disable Switch */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                Ativar Sincronização Automática
              </h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Permite enviar lembretes calculados para a agenda do Google
              </p>
            </div>

            <button
              onClick={() => handleToggleSetting('enabled')}
              className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                settings.enabled ? 'bg-red-600' : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  settings.enabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Category selection */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <Sliders className="w-3.5 h-3.5 text-red-500" />
              Categorias Sincronizadas
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { key: 'syncRevisions', label: 'Revisões Agendadas (Plano Fiat)', desc: 'Troca de óleo, velas, correia, freios' },
                { key: 'syncIPVA', label: 'IPVA Anual', desc: 'Vencimentos e cotas' },
                { key: 'syncLicenciamento', label: 'Licenciamento Detran', desc: 'Emissão e taxas anuais' },
                { key: 'syncSeguro', label: 'Seguro Automotivo', desc: 'Renovação e apólice' },
                { key: 'syncInspections', label: 'Inspeções e Vistoria', desc: 'Verificações técnicas' },
                { key: 'syncWorkshops', label: 'Agendamentos em Oficinas', desc: 'Consultas presenciais' },
              ].map((cat) => {
                const isChecked = !!settings[cat.key as keyof CalendarSyncSettings];
                return (
                  <button
                    key={cat.key}
                    onClick={() => handleToggleSetting(cat.key as keyof CalendarSyncSettings)}
                    disabled={!settings.enabled}
                    className={`p-3 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                      !settings.enabled
                        ? 'opacity-50 border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 cursor-not-allowed'
                        : isChecked
                        ? 'border-red-500/50 bg-red-500/5 dark:bg-red-500/10'
                        : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300'
                    }`}
                  >
                    <div className="mt-0.5 text-red-600 dark:text-red-500">
                      {isChecked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-zinc-400" />}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-zinc-900 dark:text-white block">
                        {cat.label}
                      </span>
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block mt-0.5">
                        {cat.desc}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sync Trigger button & Info */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-zinc-900 dark:text-white block">
                Última sincronização:
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {settings.lastSyncTimestamp
                  ? new Date(settings.lastSyncTimestamp).toLocaleString('pt-BR')
                  : 'Nunca sincronizado'}
              </span>
            </div>

            <button
              onClick={handleSyncNow}
              disabled={!accessToken || !settings.enabled || isSyncing}
              className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                !accessToken || !settings.enabled || isSyncing
                  ? 'bg-zinc-300 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 cursor-not-allowed'
                  : 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30 active:scale-95'
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Sincronizando...' : 'Sincronizar Agora'}</span>
            </button>
          </div>

          {/* List of currently synced event mappings */}
          {syncedCount > 0 && (
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center justify-between">
                <span>Eventos Sincronizados na Conta ({syncedCount})</span>
                <span className="text-[10px] text-emerald-500 font-semibold">Google Calendar API</span>
              </h4>

              <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-zinc-900">
                {Object.entries(settings.syncedEventIds).map(([key, eventId]) => {
                  const cleanName = key.startsWith('item_') 
                    ? `Plano: ${key.replace('item_', '')}` 
                    : `Documento: ${key.replace('doc_', '')}`;

                  return (
                    <div key={key} className="p-3 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                          {cleanName}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-mono hidden sm:inline">
                          ID: {eventId.slice(0, 10)}...
                        </span>
                      </div>

                      <button
                        onClick={() => setItemToDelete({ key, eventId, name: cleanName })}
                        className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Remover evento do Google Agenda"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80 flex items-center justify-between text-xs text-zinc-500">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            O Meu Fiat 500 funciona 100% offline mesmo sem a agenda
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Concluído
          </button>
        </div>

      </div>

      {/* Confirmation Modal for Destructive Delete (Mandatory for Google Calendar workspace integration) */}
      {itemToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Remover evento do Google Agenda?
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
                Tem certeza que deseja excluir o evento <strong className="text-zinc-800 dark:text-zinc-200">'{itemToDelete.name}'</strong> diretamente da sua conta Google? Esta ação modificará sua agenda online.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setItemToDelete(null)}
                disabled={isDeleting}
                className="flex-1 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDeleteEvent}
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
