import React, { useState } from 'react';
import { MaintenanceRecord, FuelLog, VehicleDocument, VehicleProfile } from '../types';
import { calculateFinancials } from '../utils/storage';
import { DollarSign, PieChart, TrendingUp, Calendar, ArrowUpRight, Fuel, Wrench, ShieldCheck, Tag } from 'lucide-react';

interface FinancialViewProps {
  vehicle: VehicleProfile;
  history: MaintenanceRecord[];
  fuelLogs: FuelLog[];
  documents: VehicleDocument[];
  onOpenQuickLog: () => void;
}

export const FinancialView: React.FC<FinancialViewProps> = ({
  vehicle,
  history,
  fuelLogs,
  documents,
  onOpenQuickLog,
}) => {
  const financials = calculateFinancials(history, fuelLogs, documents);
  const costPerKm = (financials.totalInvested / Math.max(1, vehicle.currentKm)).toFixed(2);

  // Combine all expense logs
  const allExpenses = [
    ...history.map(h => ({
      id: h.id,
      title: h.title,
      category: 'Manutenção',
      date: h.date,
      amount: h.totalCost,
      details: `${h.workshopName} (${h.km.toLocaleString('pt-BR')} km)`
    })),
    ...fuelLogs.map(f => ({
      id: f.id,
      title: `Abastecimento ${f.fuelType}`,
      category: 'Combustível',
      date: f.date,
      amount: f.totalCost,
      details: `${f.liters}L a R$ ${f.pricePerLiter}/L (${f.km.toLocaleString('pt-BR')} km)`
    })),
    ...documents.filter(d => d.status === 'Pago').map(d => ({
      id: d.id,
      title: d.title,
      category: 'Documentos',
      date: d.dueDate,
      amount: d.amount,
      details: d.category
    }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white dark:bg-zinc-900 rounded-[32px] p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm dark:shadow-none transition-colors">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-500 bg-red-500/10 px-3 py-0.5 rounded-full border border-red-500/20">
            Controle Financeiro Automático
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1">Gestão de Custos do Fiat 500</h2>
          <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm mt-0.5">
            Custo total investido, custo por quilômetro rodado e divisão detalhada de gastos por categoria.
          </p>
        </div>

        <button
          onClick={onOpenQuickLog}
          className="py-3 px-5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-red-600/30 active:scale-95 cursor-pointer"
        >
          <DollarSign className="w-4 h-4" />
          Registrar Gasto
        </button>
      </div>

      {/* Bento Grid Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Metric 1: Total Invested */}
        <div className="bg-white dark:bg-zinc-900 rounded-[28px] p-6 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-sm dark:shadow-none transition-colors">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold uppercase text-zinc-500 tracking-wider">Total Investido</span>
            <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-white">
            R$ {financials.totalInvested.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-zinc-500 mt-2">Soma total de manutenções, peças, combustível e taxas.</p>
        </div>

        {/* Metric 2: Cost per KM */}
        <div className="bg-white dark:bg-zinc-900 rounded-[28px] p-6 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-sm dark:shadow-none transition-colors">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold uppercase text-zinc-500 tracking-wider">Custo por Quilômetro</span>
            <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-red-600 dark:text-red-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-white">
            R$ {costPerKm} <span className="text-lg text-zinc-500 font-normal">/ km</span>
          </p>
          <p className="text-xs text-zinc-500 mt-2">Calculado sobre a quilometragem atual ({vehicle.currentKm.toLocaleString('pt-BR')} km).</p>
        </div>

        {/* Metric 3: Monthly Average */}
        <div className="bg-white dark:bg-zinc-900 rounded-[28px] p-6 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-sm dark:shadow-none transition-colors">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold uppercase text-zinc-500 tracking-wider">Média Mensal Estimada</span>
            <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-white">
            R$ {financials.monthlyAvg.toLocaleString('pt-BR')} <span className="text-lg text-zinc-500 font-normal">/ mês</span>
          </p>
          <p className="text-xs text-zinc-500 mt-2">Média de custos operacionais do veículo.</p>
        </div>
      </div>

      {/* Category Breakdown Cards */}
      <div className="bg-white dark:bg-zinc-900 rounded-[32px] p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none transition-colors">
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Divisão de Gastos por Categoria</h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-zinc-50 dark:bg-zinc-950/70 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/10 text-red-600 dark:text-red-500 border border-red-500/20 flex items-center justify-center">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-bold block">Manutenção & Peças</span>
              <span className="text-lg font-bold text-zinc-900 dark:text-white">R$ {financials.maintenanceTotal.toLocaleString('pt-BR')}</span>
            </div>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-950/70 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center">
              <Fuel className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-bold block">Combustível</span>
              <span className="text-lg font-bold text-zinc-900 dark:text-white">R$ {financials.fuelTotal.toLocaleString('pt-BR')}</span>
            </div>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-950/70 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-bold block">IPVA / Seguro / Taxas</span>
              <span className="text-lg font-bold text-zinc-900 dark:text-white">R$ {financials.docsTotal.toLocaleString('pt-BR')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History Log */}
      <div className="bg-white dark:bg-zinc-900 rounded-[32px] p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none transition-colors">
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Extrato Financeiro Recente</h3>

        <div className="space-y-2.5">
          {allExpenses.map(exp => (
            <div 
              key={exp.id}
              className="flex justify-between items-center p-3.5 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    exp.category === 'Manutenção' ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20' :
                    exp.category === 'Combustível' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20' :
                    'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                  }`}>
                    {exp.category}
                  </span>
                  <span className="text-xs text-zinc-500">{exp.date}</span>
                </div>
                <p className="text-sm font-bold text-zinc-900 dark:text-white mt-1">{exp.title}</p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">{exp.details}</p>
              </div>

              <span className="text-base font-extrabold text-zinc-900 dark:text-white">
                R$ {exp.amount.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
