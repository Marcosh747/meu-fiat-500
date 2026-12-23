import React, { useState } from 'react';
import { MaintenancePlanItem, VehicleProfile, MaintenanceRecord } from '../types';
import { OFFICIAL_MAINTENANCE_PLAN } from '../data/fiat500Data';
import { 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Wrench, 
  Search, 
  Filter, 
  ChevronDown, 
  Check, 
  BookOpen, 
  Sparkles,
  Tag
} from 'lucide-react';

interface MaintenancePlanViewProps {
  vehicle: VehicleProfile;
  history: MaintenanceRecord[];
  onRegisterService: (item: MaintenancePlanItem) => void;
}

export const MaintenancePlanView: React.FC<MaintenancePlanViewProps> = ({
  vehicle,
  history,
  onRegisterService,
}) => {
  const [selectedMilestone, setSelectedMilestone] = useState<number | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const milestones = [15000, 30000, 45000, 60000, 75000, 90000, 105000, 120000, 135000, 150000];

  const categories = Array.from(new Set(OFFICIAL_MAINTENANCE_PLAN.map(i => i.category)));

  const filteredItems = OFFICIAL_MAINTENANCE_PLAN.filter(item => {
    // Filter milestone
    if (selectedMilestone !== 'all') {
      const isMilestone = selectedMilestone % item.intervalKm === 0;
      if (!isMilestone) return false;
    }
    // Filter category
    if (selectedCategory !== 'all' && item.category !== selectedCategory) {
      return false;
    }
    // Search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        item.title.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term) ||
        (item.fiatPartCode && item.fiatPartCode.toLowerCase().includes(term))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-zinc-900 rounded-[32px] p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm dark:shadow-none transition-colors">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-red-500/10 text-red-600 dark:text-red-500 border border-red-500/20 text-xs font-bold px-3 py-0.5 rounded-full uppercase tracking-wider">
              Plano NATIVO FIAT
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Baseado no Manual Oficial do Fiat 500</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white">Plano Oficial de Manutenção Programada</h2>
          <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm mt-1 max-w-2xl">
            Acompanhe cada revisão com os intervalos rigorosamente definidos pela Fiat.
            {vehicle.isSevereUsage && (
              <span className="text-amber-600 dark:text-amber-400 font-semibold block mt-0.5">
                ⚡ Modo Uso Severo Ativo (Troca de óleo a cada 7.500 km ativada).
              </span>
            )}
          </p>
        </div>

        {/* Milestone Quick Filter Pills */}
        <div className="flex flex-wrap gap-1.5 max-w-md">
          <button
            onClick={() => setSelectedMilestone('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedMilestone === 'all'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            Todas as Revisões
          </button>
          {milestones.map(m => (
            <button
              key={m}
              onClick={() => setSelectedMilestone(m)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedMilestone === m
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {m / 1000}k
            </button>
          ))}
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-grow">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Buscar manutenção, peças ou código Fiat (ex: 51833230)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-red-500/50 shadow-sm transition-colors"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 dark:text-zinc-300 focus:outline-none focus:border-red-500/50 cursor-pointer shadow-sm transition-colors"
        >
          <option value="all">Todas as Categorias</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* List of Maintenance Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredItems.map(item => {
          // Find last executed record
          const lastRecord = history.find(h => h.planItemId === item.id || h.title.toLowerCase().includes(item.title.toLowerCase().slice(0, 10)));
          const lastKm = lastRecord ? lastRecord.km : 0;
          const lastDate = lastRecord ? lastRecord.date : null;

          const intervalKm = vehicle.isSevereUsage && item.severeIntervalKm ? item.severeIntervalKm : item.intervalKm;
          const nextKm = (lastKm > 0 ? lastKm : 45000) + intervalKm;
          const kmRemaining = nextKm - vehicle.currentKm;

          let statusTag = 'Em Dia';
          let statusBadgeClass = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';

          if (kmRemaining <= 0) {
            statusTag = 'Crítico / Vencido';
            statusBadgeClass = 'bg-red-500/10 text-red-600 dark:text-red-500 border-red-500/20';
          } else if (kmRemaining <= 2000) {
            statusTag = 'Próximo da Troca';
            statusBadgeClass = 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
          }

          return (
            <div 
              key={item.id}
              className="bg-white dark:bg-zinc-900 rounded-[28px] p-6 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700/80 transition-colors shadow-sm dark:shadow-none"
            >
              <div>
                {/* Header */}
                <div className="flex justify-between items-start gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-800/80 px-2.5 py-1 rounded-full">
                    {item.category}
                  </span>
                  <div className="flex gap-1.5 items-center">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${statusBadgeClass}`}>
                      {statusTag}
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      item.priority === 'Alta' ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                    }`}>
                      Prioridade {item.priority}
                    </span>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-zinc-900 dark:text-white leading-snug">{item.title}</h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">{item.description}</p>

                {/* Mileage and Specs Box */}
                <div className="mt-4 grid grid-cols-2 gap-2 bg-zinc-50 dark:bg-zinc-950/60 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 text-xs">
                  <div>
                    <span className="text-zinc-500 text-[10px] block uppercase font-medium">Intervalo de Troca</span>
                    <span className="font-bold text-zinc-900 dark:text-white">
                      {intervalKm.toLocaleString('pt-BR')} KM 
                      <span className="text-zinc-500 font-normal"> / {item.intervalMonths} mes(es)</span>
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] block uppercase font-medium">Próxima Troca Estimada</span>
                    <span className={`font-bold ${kmRemaining <= 0 ? 'text-red-600 dark:text-red-400' : 'text-zinc-800 dark:text-zinc-200'}`}>
                      {nextKm.toLocaleString('pt-BR')} KM
                    </span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-zinc-200 dark:border-zinc-800/60 flex justify-between items-center text-[11px]">
                    <span className="text-zinc-500">
                      Última execução: {lastKm > 0 ? `${lastKm.toLocaleString('pt-BR')} km (${lastDate})` : 'Sem registro prévio'}
                    </span>
                    <span className={`font-bold ${kmRemaining <= 0 ? 'text-red-600 dark:text-red-400' : kmRemaining <= 2000 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      {kmRemaining > 0 ? `Faltam ${kmRemaining.toLocaleString('pt-BR')} km` : `Vencido há ${Math.abs(kmRemaining).toLocaleString('pt-BR')} km`}
                    </span>
                  </div>
                </div>

                {/* Part Specs & Manual Notes */}
                <div className="mt-3 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  {item.fiatPartCode && (
                    <div className="flex items-center gap-1.5 text-zinc-800 dark:text-zinc-300">
                      <Tag className="w-3.5 h-3.5 text-red-600 dark:text-red-500" />
                      <span>Código Fiat OEM: <strong>{item.fiatPartCode}</strong></span>
                    </div>
                  )}

                  {item.recommendedSpecs && (
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                      <strong className="text-zinc-800 dark:text-zinc-300">Especificação Fiat:</strong> {item.recommendedSpecs}
                    </p>
                  )}

                  {item.manualReference && (
                    <div className="flex items-center gap-1 text-[10px] text-zinc-500 italic">
                      <BookOpen className="w-3 h-3 text-red-500 dark:text-red-400" />
                      <span>Referência: {item.manualReference}</span>
                    </div>
                  )}

                  {item.notes && (
                    <p className="text-[11px] text-amber-800 dark:text-amber-300/90 bg-amber-500/10 p-2 rounded-xl border border-amber-500/20 mt-2">
                      💡 {item.notes}
                    </p>
                  )}
                </div>
              </div>

              {/* Action CTA */}
              <div className="mt-5 pt-3 border-t border-zinc-200 dark:border-zinc-800/80 flex justify-between items-center">
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  <span>Custo médio estim.: </span>
                  <span className="text-zinc-900 dark:text-white font-bold">R$ {item.avgCost.toFixed(2)}</span>
                </div>

                <button
                  onClick={() => onRegisterService(item)}
                  className="py-2 px-4 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-red-600/30 flex items-center gap-1.5 active:scale-95 cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  Registrar Troca
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
