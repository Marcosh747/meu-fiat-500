import React, { useState } from 'react';
import { FIAT_500_PARTS_CATALOG } from '../data/fiat500Data';
import { FiatPartItem } from '../types';
import { Package, Search, Tag, ExternalLink, CheckCircle2, ShieldAlert, Sparkles, BookOpen } from 'lucide-react';

export const PartsCatalogView: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = Array.from(new Set(FIAT_500_PARTS_CATALOG.map(p => p.category)));

  const filteredParts = FIAT_500_PARTS_CATALOG.filter(part => {
    if (selectedCategory !== 'all' && part.category !== selectedCategory) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        part.name.toLowerCase().includes(term) ||
        part.fiatCode.toLowerCase().includes(term) ||
        part.description.toLowerCase().includes(term) ||
        (part.parallelCodes && part.parallelCodes.some(pc => pc.code.toLowerCase().includes(term) || pc.brand.toLowerCase().includes(term)))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white dark:bg-zinc-900 rounded-[32px] p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm dark:shadow-none transition-colors">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-500 bg-red-500/10 px-3 py-0.5 rounded-full border border-red-500/20">
            Catálogo Específico Fiat 500
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1">Banco de Peças & Códigos Genuínos</h2>
          <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm mt-0.5 max-w-2xl">
            Códigos OEM Fiat, equivalências de marcas recomendadas (Petronas, NGK, Dayco, Bosch, Tecfil) e vida útil de cada componente.
          </p>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-950/80 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
          <Package className="w-8 h-8 text-red-600 dark:text-red-500" />
          <div>
            <span className="text-lg font-bold text-zinc-900 dark:text-white block leading-none">{FIAT_500_PARTS_CATALOG.length} Peças</span>
            <span className="text-[10px] text-zinc-500 uppercase">Catalogadas com Códigos Fiat</span>
          </div>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-grow">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Buscar por nome da peça, código Fiat (ex: 51833230) ou marca..."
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

      {/* Grid of Parts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredParts.map(part => (
          <div 
            key={part.id}
            className="bg-white dark:bg-zinc-900 rounded-[28px] p-6 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors shadow-sm dark:shadow-none"
          >
            <div>
              <div className="flex justify-between items-start gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-full">
                  {part.category}
                </span>
                <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                  Preço Médio ~ R$ {part.avgPrice.toFixed(2)}
                </span>
              </div>

              <h3 className="text-base font-bold text-zinc-900 dark:text-white leading-snug">{part.name}</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">{part.description}</p>

              {/* Codes Box */}
              <div className="mt-4 bg-zinc-50 dark:bg-zinc-950/70 p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/60 pb-1.5">
                  <span className="text-zinc-500 text-[11px]">Código Fiat OEM:</span>
                  <span className="font-mono font-bold text-red-600 dark:text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                    {part.fiatCode}
                  </span>
                </div>

                {part.parallelCodes && part.parallelCodes.length > 0 && (
                  <div>
                    <span className="text-zinc-500 text-[10px] block uppercase font-bold mb-1">Códigos Paralelos Equivalentes:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {part.parallelCodes.map((pc, i) => (
                        <span key={i} className="bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-300 font-mono text-[11px] px-2 py-0.5 rounded-md border border-zinc-200 dark:border-zinc-800">
                          <strong>{pc.brand}:</strong> {pc.code}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Compatibility tags */}
              <div className="mt-3 space-y-1.5">
                <div className="flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-400">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Compatível com: {part.compatibility.join(', ')}</span>
                </div>

                {part.lifespanKm && (
                  <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                    ⏱️ Vida útil estimada: <strong>{part.lifespanKm.toLocaleString('pt-BR')} km</strong> {part.lifespanMonths ? `ou ${part.lifespanMonths} meses` : ''}
                  </p>
                )}

                {part.manualNotes && (
                  <p className="text-[11px] text-amber-800 dark:text-amber-300/90 bg-amber-500/10 p-2 rounded-xl border border-amber-500/20 mt-2">
                    📖 <strong>Instrução Fiat:</strong> {part.manualNotes}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800/80 flex justify-between items-center text-xs text-zinc-500">
              <span>Fabricantes recomendados: {part.recommendedBrands.join(', ')}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
