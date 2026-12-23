import React from 'react';
import { Settings, ShieldCheck, Car, RefreshCw, Sun, Moon, Bell, Calendar, Cloud } from 'lucide-react';
import { VehicleProfile } from '../types';

interface HeaderProps {
  vehicle: VehicleProfile;
  theme: 'dark' | 'light';
  unreadNotificationsCount: number;
  isCalendarSynced?: boolean;
  isDriveBackupEnabled?: boolean;
  onToggleTheme: () => void;
  onOpenNotifications: () => void;
  onOpenGoogleCalendar: () => void;
  onOpenDriveBackup: () => void;
  onOpenVehicleConfig: () => void;
  onOpenMileageModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  vehicle,
  theme,
  unreadNotificationsCount,
  isCalendarSynced,
  isDriveBackupEnabled,
  onToggleTheme,
  onOpenNotifications,
  onOpenGoogleCalendar,
  onOpenDriveBackup,
  onOpenVehicleConfig,
  onOpenMileageModal,
}) => {
  return (
    <header className="flex justify-between items-center mb-6">
      <div className="flex items-center gap-4">
        <button 
          onClick={onOpenVehicleConfig}
          className="w-12 h-12 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center font-bold text-xl italic text-white shadow-lg shadow-red-600/30 transition-transform active:scale-95 cursor-pointer"
          title="Configurações do Fiat 500"
        >
          500
        </button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Meu <span className="text-red-600 dark:text-red-500">Fiat 500</span>
            </h1>
            <span className="bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              {vehicle.model.includes('8V') ? '1.4 8V' : '1.4 16V'}
            </span>
          </div>
          <p className="text-zinc-500 dark:text-zinc-400 text-xs flex items-center gap-1 mt-0.5">
            Manual do Proprietário & Plano Oficial Fiat
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Odometer quick pill */}
        <button
          onClick={onOpenMileageModal}
          className="hidden sm:flex px-3.5 py-2 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-full border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 items-center gap-2 transition-colors text-xs font-semibold shadow-sm cursor-pointer"
          title="Clique para atualizar a quilometragem atual"
        >
          <Car className="w-3.5 h-3.5 text-red-600 dark:text-red-500" />
          <span>{vehicle.currentKm.toLocaleString('pt-BR')} KM</span>
          <RefreshCw className="w-3 h-3 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200" />
        </button>

        {/* OBD status badge */}
        <div className="hidden lg:flex px-3.5 py-2 bg-white dark:bg-zinc-900 rounded-full border border-zinc-200 dark:border-zinc-800/80 items-center gap-2 shadow-sm">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
          <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 tracking-wider">
            OBD-II CONECTADO
          </span>
        </div>

        {/* Internal Notifications Bell button with badge */}
        <button
          onClick={onOpenNotifications}
          className="relative w-10 h-10 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:scale-105 transition-all shadow-sm cursor-pointer"
          title="Notificações Internas de Manutenção"
        >
          <Bell className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white font-bold text-[10px] rounded-full flex items-center justify-center shadow-md animate-pulse">
              {unreadNotificationsCount}
            </span>
          )}
        </button>

        {/* Google Drive Backup Button */}
        <button
          onClick={onOpenDriveBackup}
          className="relative w-10 h-10 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-blue-600 dark:text-blue-400 hover:scale-105 transition-all shadow-sm cursor-pointer"
          title="Google Drive (Backup em Nuvem e Versões)"
        >
          <Cloud className="w-4 h-4" />
          {isDriveBackupEnabled && (
            <span className="absolute bottom-1 right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-zinc-900" />
          )}
        </button>

        {/* Google Calendar button */}
        <button
          onClick={onOpenGoogleCalendar}
          className="relative w-10 h-10 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 hover:scale-105 transition-all shadow-sm cursor-pointer"
          title="Google Agenda (Sincronização de Lembretes)"
        >
          <Calendar className="w-4 h-4" />
          {isCalendarSynced && (
            <span className="absolute bottom-1 right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-zinc-900" />
          )}
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={onToggleTheme}
          className="w-10 h-10 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-amber-500 dark:text-amber-400 hover:scale-105 transition-all shadow-sm cursor-pointer"
          title={theme === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600" />
          )}
        </button>

        {/* Vehicle config gear */}
        <button
          onClick={onOpenVehicleConfig}
          className="w-10 h-10 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors shadow-sm cursor-pointer"
          title="Configurações do Veículo"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};


