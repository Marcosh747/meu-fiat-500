import React from 'react';
import { 
  VehicleProfile, 
  MaintenanceRecord, 
  FuelLog, 
  VehicleDocument 
} from '../types';
import { 
  calculateVehicleHealth, 
  getNextServiceMilestone, 
  calculateFinancials 
} from '../utils/storage';
import { OFFICIAL_MAINTENANCE_PLAN } from '../data/fiat500Data';
import { 
  Car, 
  AlertTriangle, 
  CheckCircle2, 
  Droplet, 
  Gauge, 
  ChevronRight, 
  Sparkles, 
  Wrench, 
  ArrowUpRight, 
  Thermometer, 
  Wind,
  ShieldAlert,
  Fuel
} from 'lucide-react';

interface DashboardProps {
  vehicle: VehicleProfile;
  history: MaintenanceRecord[];
  fuelLogs: FuelLog[];
  documents: VehicleDocument[];
  onOpenMileageModal: () => void;
  onOpenQuickLog: () => void;
  onNavigateTab: (tab: 'plan' | 'parts' | 'financial' | 'manual') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  vehicle,
  history,
  fuelLogs,
  documents,
  onOpenMileageModal,
  onOpenQuickLog,
  onNavigateTab,
}) => {
  const { score: healthScore, statusText: healthStatus } = calculateVehicleHealth(vehicle, history);
  const nextMilestone = getNextServiceMilestone(vehicle.currentKm);
  const kmToNextMilestone = Math.max(0, nextMilestone - vehicle.currentKm);
  const milestoneProgress = Math.min(100, Math.max(0, ((15000 - kmToNextMilestone) / 15000) * 100));

  const financials = calculateFinancials(history, fuelLogs, documents);

  // Find oil maintenance status
  const oilItem = OFFICIAL_MAINTENANCE_PLAN.find(i => i.id === 'm-oil-filter');
  const lastOilRecord = history.find(h => h.planItemId === 'm-oil-filter' || h.title.toLowerCase().includes('óleo'));
  const lastOilKm = lastOilRecord ? lastOilRecord.km : 0;
  const oilInterval = vehicle.isSevereUsage ? 7500 : 15000;
  const nextOilKm = (lastOilKm > 0 ? lastOilKm : 45000) + oilInterval;
  const kmToOilChange = Math.max(0, nextOilKm - vehicle.currentKm);
  const oilHealthPercent = Math.min(100, Math.max(0, Math.round((kmToOilChange / oilInterval) * 100)));

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-grow auto-rows-min">
      {/* 1. HERO CARD: Vehicle Display & Health */}
      <div className="md:col-span-7 bg-white dark:bg-zinc-900 rounded-[32px] p-4 sm:p-5 border border-zinc-200 dark:border-zinc-800 relative overflow-hidden group flex flex-col justify-between min-h-[230px] shadow-md dark:shadow-none transition-colors">
        {/* Ambient Glow */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-red-600/10 dark:bg-red-600/15 blur-3xl rounded-full pointer-events-none"></div>

        {/* Top Header info */}
        <div className="flex justify-between items-start z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-red-600 dark:text-red-500">Fiat 500 Original</span>
              <span className="text-[10px] text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">{vehicle.year}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white mt-0.5">{vehicle.model}</h2>
          </div>

          <div className="text-right cursor-pointer group-hover:opacity-100 transition-opacity" onClick={onOpenMileageModal}>
            <div className="flex items-baseline justify-end gap-1.5">
              <span className="text-4xl sm:text-5xl font-black text-zinc-900 dark:text-white italic tracking-tight">
                {vehicle.currentKm.toLocaleString('pt-BR')}
              </span>
              <span className="text-lg font-bold not-italic text-zinc-500">KM</span>
            </div>
            <p className="text-xs text-red-600 dark:text-red-400 font-medium flex items-center justify-end gap-1 hover:underline">
              Atualizar Odômetro <ArrowUpRight className="w-3 h-3" />
            </p>
          </div>
        </div>

        {/* Vehicle Image & Emblem */}
        <div className="my-2 flex justify-center items-center relative z-0">
          <div className="relative max-w-xs sm:max-w-sm w-full h-18 sm:h-22 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-950/50 shadow-inner group-hover:border-zinc-300 dark:group-hover:border-zinc-700/60 transition-colors">
            <img 
              src="/src/assets/images/fiat_500_red_1786286983618.jpg" 
              alt="Fiat 500 Red" 
              className="w-full h-full object-cover object-center opacity-95 dark:opacity-90 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-transparent to-transparent dark:from-zinc-900 dark:via-transparent dark:to-transparent"></div>
            <div className="absolute bottom-2 left-3 flex items-center gap-1.5">
              <span className="text-base">🇮🇹</span>
              <span className="text-[11px] font-bold text-zinc-800 dark:text-zinc-300 tracking-wider uppercase drop-shadow-md">
                {vehicle.licensePlate} • {vehicle.color}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Health Bar */}
        <div className="flex justify-between items-end z-10 pt-2 border-t border-zinc-200 dark:border-zinc-800/60">
          <div>
            <p className="text-xs uppercase tracking-widest text-zinc-500 mb-0.5">Saúde Geral do Veículo</p>
            <div className="flex items-baseline gap-2">
              <span className={`text-3xl font-extrabold ${healthScore > 80 ? 'text-emerald-600 dark:text-emerald-400' : healthScore > 60 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-500'}`}>
                {healthScore}%
              </span>
              <span className="text-zinc-500 dark:text-zinc-400 text-xs font-medium italic">{healthStatus}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-8 rounded-full ${healthScore >= 40 ? 'bg-emerald-500' : 'bg-zinc-200 dark:bg-zinc-800'}`}></div>
            <div className={`w-1.5 h-6 rounded-full ${healthScore >= 60 ? 'bg-emerald-500' : 'bg-zinc-200 dark:bg-zinc-800'}`}></div>
            <div className={`w-1.5 h-10 rounded-full ${healthScore >= 80 ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-zinc-200 dark:bg-zinc-800'}`}></div>
            <div className={`w-1.5 h-7 rounded-full ${healthScore >= 95 ? 'bg-emerald-500' : 'bg-zinc-200 dark:bg-zinc-800'}`}></div>
          </div>
        </div>
      </div>

      {/* 2. NEXT REVISION CARD */}
      <div className="md:col-span-5 bg-white dark:bg-zinc-900 rounded-[32px] p-6 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-md dark:shadow-none transition-colors">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">Próxima Revisão</span>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mt-0.5">Revisão Fiat {nextMilestone.toLocaleString('pt-BR')} KM</h3>
          </div>
          <span className="bg-red-500/10 text-red-600 dark:text-red-500 border border-red-500/20 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
            Plano Oficial
          </span>
        </div>

        <div className="my-3">
          <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400 mb-1">
            <span>Faltam {kmToNextMilestone.toLocaleString('pt-BR')} KM</span>
            <span className="text-zinc-500 font-mono">{Math.round(milestoneProgress)}% concluído</span>
          </div>
          <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-red-600 h-full rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(220,38,38,0.7)]"
              style={{ width: `${milestoneProgress}%` }}
            ></div>
          </div>
        </div>

        <div className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-950/60 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
          <div className="flex items-center gap-2 text-zinc-800 dark:text-zinc-300 font-medium">
            <Wrench className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
            <span>Principais itens da revisão {nextMilestone / 1000}k:</span>
          </div>
          <ul className="list-disc list-inside space-y-0.5 text-zinc-600 dark:text-zinc-400 pl-1">
            {nextMilestone === 60000 ? (
              <>
                <li>Substituição da Correia Dentada e Correia dos Auxiliares</li>
                <li>Troca do Jogo de Velas de Ignição</li>
                <li>Troca de Óleo + Filtro de Ar e Cabine</li>
              </>
            ) : (
              <>
                <li>Troca de Óleo do Motor e Filtro de Óleo</li>
                <li>Inspeção de Pastilhas de Freio, Suspensão e Pneus</li>
                <li>Verificação do Líquido de Arrefecimento Paraflu</li>
              </>
            )}
          </ul>
        </div>

        <button 
          onClick={() => onNavigateTab('plan')}
          className="mt-3 w-full py-2.5 px-4 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white text-xs font-bold rounded-2xl flex items-center justify-center gap-2 transition-colors border border-zinc-200 dark:border-zinc-700/50 cursor-pointer"
        >
          Ver Plano de Manutenção Completo <ChevronRight className="w-4 h-4 text-red-600 dark:text-red-400" />
        </button>
      </div>

      {/* 3. ENGINE OIL MONITOR CARD */}
      <div className="md:col-span-4 bg-white dark:bg-zinc-900 rounded-[32px] p-6 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-md dark:shadow-none transition-colors">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Droplet className="w-4 h-4 text-amber-500 dark:text-amber-400" />
            <h3 className="text-sm font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Óleo do Motor</h3>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono">
            {vehicle.model.includes('16V') ? '5W30 Sintético' : '15W40 Semissint.'}
          </span>
        </div>

        <div className="my-4 flex items-center justify-between gap-4">
          <div className="relative w-20 h-20 flex-shrink-0">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-zinc-200 dark:text-zinc-800" />
              <circle 
                cx="40" cy="40" r="32" 
                stroke="currentColor" strokeWidth="6" fill="transparent" 
                strokeDasharray="201" 
                strokeDashoffset={201 - (201 * oilHealthPercent) / 100}
                className={oilHealthPercent > 50 ? 'text-amber-500 dark:text-amber-400' : oilHealthPercent > 20 ? 'text-amber-600 dark:text-amber-500' : 'text-red-600 dark:text-red-500'} 
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-zinc-900 dark:text-white">
              {oilHealthPercent}%
            </span>
          </div>

          <div className="flex-grow">
            <p className="text-2xl font-bold text-zinc-900 dark:text-white">+{kmToOilChange.toLocaleString('pt-BR')} KM</p>
            <p className="text-xs text-zinc-500 mt-0.5">
              {vehicle.isSevereUsage ? 'Uso Severo (Troca a cada 7.500 km)' : 'Uso Normal (Troca a cada 15.000 km)'}
            </p>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-1 italic">
              Óleo indicado: <span className="text-amber-700 dark:text-amber-300 font-medium">{vehicle.model.includes('16V') ? 'Selènia K Pure Energy 5W30' : 'Selènia Performer 15W40'}</span>
            </p>
          </div>
        </div>

        {vehicle.model.includes('16V') && (
          <div className="bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-2xl flex items-start gap-2 text-[11px] text-amber-800 dark:text-amber-300">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <span>
              <strong>Atenção MultiAir:</strong> Carro inativo por mais de 30 dias exige partida prolongada de 40s para lubrificar o cabeçote (Pág. B-1).
            </span>
          </div>
        )}
      </div>

      {/* 4. SMART ALERTS & QUICK DIAGNOSTICS CARD */}
      <div className="md:col-span-4 bg-white dark:bg-zinc-900 rounded-[32px] p-6 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-md dark:shadow-none transition-colors">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-red-600 dark:text-red-500" />
            <h3 className="text-sm font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Lembretes Inteligentes Fiat</h3>
          </div>
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
        </div>

        <div className="my-3 space-y-2.5">
          {/* Tire Pressure */}
          <div className="flex items-center justify-between p-2.5 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300">
                <Gauge className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-900 dark:text-white">Pressão dos Pneus</p>
                <p className="text-[10px] text-zinc-500">Média: 32 D / 29 T psi • Estepe: 40 psi</p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              OK
            </span>
          </div>

          {/* Cold Start Fuel */}
          <div className="flex items-center justify-between p-2.5 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300">
                <Fuel className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-900 dark:text-white">Partida a Frio (Flex)</p>
                <p className="text-[10px] text-zinc-500">Gasolina Podium / V-Power 0.5L</p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
              Trocar a cada 3m
            </span>
          </div>

          {/* Coolant */}
          <div className="flex items-center justify-between p-2.5 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300">
                <Thermometer className="w-4 h-4 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-900 dark:text-white">Arrefecimento Paraflu</p>
                <p className="text-[10px] text-zinc-500">50% CoolantUP Vermelho Organic</p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              Nível Normal
            </span>
          </div>
        </div>

        <button 
          onClick={() => onNavigateTab('manual')}
          className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center gap-1 py-1 cursor-pointer"
        >
          Ver Tabela de Pressão & Fusíveis no Manual <ChevronRight className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
        </button>
      </div>

      {/* 5. FINANCIAL INVESTMENT BENTO CARD */}
      <div className="md:col-span-4 bg-white dark:bg-zinc-900 rounded-[32px] p-6 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-md dark:shadow-none transition-colors">
        <div>
          <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">Investimento Total no Veículo</h3>
          <p className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-white">
            R$ {financials.totalInvested.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <div className="flex items-center gap-2 mt-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md text-zinc-800 dark:text-zinc-300 font-medium">
              R$ {(financials.totalInvested / Math.max(1, vehicle.currentKm)).toFixed(2)} / KM
            </span>
            <span>Custo Médio por KM</span>
          </div>
        </div>

        {/* Visual Bar Graph */}
        <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800/80">
          <div className="flex justify-between text-[11px] text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span>Manutenção (R$ {financials.maintenanceTotal})</span>
            <span>Combustível (R$ {financials.fuelTotal})</span>
          </div>
          <div className="flex items-end gap-1.5 h-10">
            <div className="flex-1 bg-zinc-200 dark:bg-zinc-800 h-2/5 rounded-sm"></div>
            <div className="flex-1 bg-zinc-200 dark:bg-zinc-800 h-3/5 rounded-sm"></div>
            <div className="flex-1 bg-red-600 h-full rounded-sm shadow-[0_0_8px_rgba(220,38,38,0.5)]"></div>
            <div className="flex-1 bg-zinc-200 dark:bg-zinc-800 h-4/5 rounded-sm"></div>
            <div className="flex-1 bg-zinc-200 dark:bg-zinc-800 h-3/4 rounded-sm"></div>
          </div>
        </div>
      </div>

      {/* 6. RED PROMINENT ACTION CARD: Official Manual Tip */}
      <div className="md:col-span-12 bg-red-600 rounded-[32px] p-6 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xl shadow-red-950/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 text-9xl opacity-10 pointer-events-none select-none font-black italic">
          FIAT
        </div>

        <div className="z-10">
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-white/20 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full">
              Dica Oficial do Manual Fiat
            </span>
            <span className="text-xs text-white/80">Recomendação do Fabricante</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight">Inspeção Preventiva de Filtros e Correias</h3>
          <p className="text-white/90 text-xs sm:text-sm mt-1 max-w-2xl">
            A troca no tempo correto do filtro de ar e do óleo Selènia garante menor consumo de combustível e protege os atuadores eletro-hidráulicos do sistema MultiAir.
          </p>
        </div>

        <button 
          onClick={onOpenQuickLog}
          className="z-10 whitespace-nowrap bg-white text-red-600 hover:bg-zinc-100 py-3 px-6 rounded-2xl font-extrabold text-sm shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center gap-2"
        >
          <Wrench className="w-4 h-4 text-red-600" />
          REGISTRAR SERVIÇO
        </button>
      </div>
    </div>
  );
};
