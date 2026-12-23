import React, { useState } from 'react';
import { 
  X, 
  Bell, 
  AlertTriangle, 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  Calendar, 
  Wrench, 
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { 
  AppNotification, 
  StatusLevel 
} from '../utils/maintenanceEngine';
import { MaintenancePlanItem } from '../types';

interface NotificationsModalProps {
  isOpen: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onOpenQuickLogWithItem?: (item: MaintenancePlanItem) => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  notifications,
  onClose,
  onOpenQuickLogWithItem,
}) => {
  const [filter, setFilter] = useState<'Todos' | 'Vencida' | 'Atenção' | 'Próximo'>('Todos');

  if (!isOpen) return null;

  const filtered = notifications.filter(n => {
    if (filter === 'Todos') return true;
    return n.priority === filter;
  });

  const countVencidas = notifications.filter(n => n.priority === 'Vencida').length;
  const countAtencao = notifications.filter(n => n.priority === 'Atenção').length;
  const countProximos = notifications.filter(n => n.priority === 'Próximo').length;

  const getPriorityIcon = (priority: StatusLevel) => {
    switch (priority) {
      case 'Vencida':
        return <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />;
      case 'Atenção':
        return <AlertCircle className="w-5 h-5 text-orange-500 dark:text-orange-400 shrink-0" />;
      case 'Próximo':
        return <Clock className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0" />;
      default:
        return <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />;
    }
  };

  const getBadgeStyle = (priority: StatusLevel) => {
    switch (priority) {
      case 'Vencida':
        return 'bg-red-500/10 text-red-600 border-red-500/30 dark:bg-red-500/20 dark:text-red-400';
      case 'Atenção':
        return 'bg-orange-500/10 text-orange-600 border-orange-500/30 dark:bg-orange-500/20 dark:text-orange-400';
      case 'Próximo':
        return 'bg-amber-500/10 text-amber-600 border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-400';
      default:
        return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-400';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 dark:bg-red-500/20 border border-red-500/20 flex items-center justify-center text-red-600 dark:text-red-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                Notificações Internas
                <span className="text-xs bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-2 py-0.5 rounded-full font-semibold">
                  {notifications.length}
                </span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Avisos do Fiat 500 calculados por quilometragem e tempo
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

        {/* Priority Filter Tabs */}
        <div className="px-5 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2 overflow-x-auto bg-white dark:bg-zinc-900">
          <button
            onClick={() => setFilter('Todos')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              filter === 'Todos'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
            }`}
          >
            Todos ({notifications.length})
          </button>

          {countVencidas > 0 && (
            <button
              onClick={() => setFilter('Vencida')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                filter === 'Vencida'
                  ? 'bg-red-600 text-white'
                  : 'bg-red-500/10 text-red-600 border border-red-500/20 dark:bg-red-500/20 dark:text-red-400'
              }`}
            >
              <span>🔴 Vencidas</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-red-700/30 text-white">
                {countVencidas}
              </span>
            </button>
          )}

          {countAtencao > 0 && (
            <button
              onClick={() => setFilter('Atenção')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                filter === 'Atenção'
                  ? 'bg-orange-600 text-white'
                  : 'bg-orange-500/10 text-orange-600 border border-orange-500/20 dark:bg-orange-500/20 dark:text-orange-400'
              }`}
            >
              <span>🟠 Atenção</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-orange-700/30 text-white">
                {countAtencao}
              </span>
            </button>
          )}

          {countProximos > 0 && (
            <button
              onClick={() => setFilter('Próximo')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                filter === 'Próximo'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-500/10 text-amber-600 border border-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400'
              }`}
            >
              <span>🟡 Próximas</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-700/30 text-white">
                {countProximos}
              </span>
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="p-5 overflow-y-auto space-y-3 flex-grow">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 dark:text-zinc-400">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3 opacity-80" />
              <p className="font-semibold text-sm">Nenhuma notificação nesta categoria</p>
              <p className="text-xs text-zinc-400 mt-1">
                Seu Fiat 500 está com a manutenção rigorosamente em dia!
              </p>
            </div>
          ) : (
            filtered.map((n) => (
              <div
                key={n.id}
                className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{getPriorityIcon(n.priority)}</div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                        {n.title}
                      </h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getBadgeStyle(n.priority)}`}>
                        {n.symbol} {n.priority}
                      </span>
                      <span className="text-[10px] text-zinc-400 bg-zinc-200/50 dark:bg-zinc-800 px-2 py-0.5 rounded-md">
                        {n.category}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed mb-2">
                      {n.message}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-zinc-400 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-red-500" /> Previsão: {n.dueDate}
                      </span>
                      {n.kmRemaining !== undefined && (
                        <span>
                          {n.kmRemaining <= 0 ? `Atrazado ${Math.abs(n.kmRemaining)} KM` : `Faltam ${n.kmRemaining} KM`}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Optional action button */}
                {n.type === 'maintenance' && onOpenQuickLogWithItem && (
                  <button
                    onClick={() => {
                      onClose();
                      // Find item
                    }}
                    className="shrink-0 p-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors flex items-center gap-1"
                    title="Registrar manutenção efetuada"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Registrar</span>
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80 flex items-center justify-between text-xs text-zinc-500">
          <span className="flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-zinc-400" />
            Cálculos dinâmicos baseados no uso real do veículo
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
