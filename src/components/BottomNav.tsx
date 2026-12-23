import React from 'react';
import { Home, CalendarCheck, Package, Wrench, Plus, DollarSign, BookOpen } from 'lucide-react';

export type NavTab = 'dashboard' | 'plan' | 'parts' | 'financial' | 'manual';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onOpenQuickLog: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  onOpenQuickLog,
}) => {
  return (
    <nav className="h-20 bg-white/90 dark:bg-zinc-900/95 backdrop-blur-md mt-6 rounded-[24px] border border-zinc-200 dark:border-zinc-800 px-6 sm:px-10 flex justify-between items-center shadow-xl dark:shadow-2xl relative z-40 transition-colors">
      {/* Tab 1: Dashboard */}
      <button
        onClick={() => onTabChange('dashboard')}
        className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
          activeTab === 'dashboard' ? 'text-red-600 dark:text-red-500 font-bold' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
        }`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Início</span>
      </button>

      {/* Tab 2: Plano Oficial */}
      <button
        onClick={() => onTabChange('plan')}
        className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
          activeTab === 'plan' ? 'text-red-600 dark:text-red-500 font-bold' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
        }`}
      >
        <CalendarCheck className="w-5 h-5" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Plano</span>
      </button>

      {/* Center Floating Action Button (+) */}
      <button
        onClick={onOpenQuickLog}
        className="w-14 h-14 bg-red-600 hover:bg-red-500 rounded-full flex items-center justify-center text-white text-2xl -mt-10 border-4 border-zinc-100 dark:border-zinc-950 shadow-xl shadow-red-600/30 cursor-pointer hover:scale-105 active:scale-95 transition-all"
        title="Registrar Nova Atividade"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Tab 3: Peças & Catálogo */}
      <button
        onClick={() => onTabChange('parts')}
        className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
          activeTab === 'parts' ? 'text-red-600 dark:text-red-500 font-bold' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
        }`}
      >
        <Package className="w-5 h-5" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Peças</span>
      </button>

      {/* Tab 4: Financeiro / Manual */}
      <button
        onClick={() => onTabChange('financial')}
        className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
          activeTab === 'financial' ? 'text-red-600 dark:text-red-500 font-bold' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
        }`}
      >
        <DollarSign className="w-5 h-5" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Custos</span>
      </button>

      {/* Tab 5: Manual Digital */}
      <button
        onClick={() => onTabChange('manual')}
        className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
          activeTab === 'manual' ? 'text-red-600 dark:text-red-500 font-bold' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
        }`}
      >
        <BookOpen className="w-5 h-5" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Manual</span>
      </button>
    </nav>
  );
};
