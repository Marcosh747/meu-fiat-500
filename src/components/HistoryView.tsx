import React, { useState } from 'react';
import { MaintenanceRecord } from '../types';
import { Wrench, Calendar, DollarSign, FileText, CheckCircle, ShieldCheck, Search, Plus, MapPin } from 'lucide-react';

interface HistoryViewProps {
  history: MaintenanceRecord[];
  onOpenQuickLog: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ history, onOpenQuickLog }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = Array.from(new Set(history.map(h => h.category)));

  const filteredHistory = history.filter(item => {
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        item.title.toLowerCase().includes(term) ||
        item.workshopName.toLowerCase().includes(term) ||
        (item.notes && item.notes.toLowerCase().includes(term))
      );
    }
    return true;
  });

  const totalSpent = history.reduce((sum, h) => sum + h.totalCost, 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-zinc-900 rounded-[32px] p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm dark:shadow-none transition-colors">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-500 bg-red-500/10 px-3 py-0.5 rounded-full border border-red-500/20">
            Histórico de Serviços
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1">Histórico Completo de Manutenção</h2>
          <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm mt-0.5">
            Registro de todas as revisões, peças substituídas, oficinas e garantias do seu Fiat 500.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 px-4 py-2 rounded-2xl text-right">
            <span className="text-[10px] text-zinc-500 uppercase font-bold block">Total em Manutenções</span>
            <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">R$ {totalSpent.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>

          <button
            onClick={onOpenQuickLog}
            className="py-3 px-5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-red-600/30 active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Novo Registro
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-grow">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Buscar por oficina, serviço ou observações..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-red-500/50 shadow-sm transition-colors"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 dark:text-zinc-300 focus:outline-none cursor-pointer shadow-sm transition-colors"
        >
          <option value="all">Todas as Categorias</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Timeline List */}
      <div className="space-y-4">
        {filteredHistory.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 rounded-[28px] p-12 text-center border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none transition-colors">
            <Wrench className="w-12 h-12 text-zinc-400 dark:text-zinc-600 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-300">Nenhum serviço encontrado</h3>
            <p className="text-xs text-zinc-500 mt-1">Registre manutenções executadas para criar o histórico do veículo.</p>
          </div>
        ) : (
          filteredHistory.map(record => (
            <div 
              key={record.id}
              className="bg-white dark:bg-zinc-900 rounded-[28px] p-6 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors shadow-sm dark:shadow-none"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="bg-red-500/10 text-red-600 dark:text-red-500 text-[10px] font-bold px-2.5 py-1 rounded-full border border-red-500/20 uppercase">
                    {record.category}
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" />
                    {record.date}
                  </span>
                  <span className="text-xs text-zinc-800 dark:text-zinc-300 font-bold bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 rounded-full">
                    {record.km.toLocaleString('pt-BR')} KM
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                    R$ {record.totalCost.toFixed(2)}
                  </span>
                </div>
              </div>

              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">{record.title}</h3>

              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-zinc-600 dark:text-zinc-400">
                <span className="flex items-center gap-1 text-zinc-800 dark:text-zinc-300">
                  <MapPin className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                  {record.workshopName} {record.mechanicName ? `• ${record.mechanicName}` : ''}
                </span>

                {record.warrantyMonths && (
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Garantia: {record.warrantyMonths} meses (Até {record.warrantyExpirationDate})
                  </span>
                )}

                {record.hasInvoice && (
                  <span className="flex items-center gap-1 text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md">
                    <FileText className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    Nota Fiscal Anexada
                  </span>
                )}
              </div>

              {/* Parts used breakdown */}
              {record.partsUsed && record.partsUsed.length > 0 && (
                <div className="mt-4 bg-zinc-50 dark:bg-zinc-950/60 p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-2">
                    Peças & Insumos Utilizados:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {record.partsUsed.map((part, idx) => (
                      <div key={idx} className="flex justify-between items-center text-zinc-800 dark:text-zinc-300 bg-white dark:bg-zinc-900/80 p-2 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <div>
                          <span className="font-semibold">{part.name}</span>
                          {part.partCode && <span className="text-[10px] text-zinc-500 block">Cód: {part.partCode}</span>}
                        </div>
                        <span className="text-zinc-500 dark:text-zinc-400 font-mono">
                          {part.quantity}x R$ {part.unitPrice.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2 text-right text-[11px] text-zinc-500 dark:text-zinc-400 pt-2 border-t border-zinc-200 dark:border-zinc-800/60">
                    Peças: R$ {record.partsCost.toFixed(2)} + Mão de Obra: R$ {record.laborCost.toFixed(2)}
                  </div>
                </div>
              )}

              {record.notes && (
                <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400 italic bg-zinc-50 dark:bg-zinc-950/40 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800/40">
                  "{record.notes}"
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
