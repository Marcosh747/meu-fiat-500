import React, { useState } from 'react';
import { FUSE_BOX_DATA, WARNING_LIGHTS_DATA } from '../data/fiat500Data';
import { BookOpen, Search, Zap, AlertTriangle, Droplet, Gauge, Info, ChevronRight, ShieldAlert } from 'lucide-react';

export const ManualQuickRefView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'fuses' | 'lights' | 'fluids' | 'tires' | 'tips'>('fuses');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredFuses = FUSE_BOX_DATA.filter(f => 
    f.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.circuit.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredLights = WARNING_LIGHTS_DATA.filter(l =>
    l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.actionRequired.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white dark:bg-zinc-900 rounded-[32px] p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm dark:shadow-none transition-colors">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-500 bg-red-500/10 px-3 py-0.5 rounded-full border border-red-500/20">
            Manual do Proprietário Digital
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1">Guia de Referência Rápida Fiat 500</h2>
          <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm mt-0.5 max-w-2xl">
            Consulte a caixa de fusíveis, significados das luzes-espia do painel, tabela de pressão de pneus e capacidades de fluídos.
          </p>
        </div>

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setActiveTab('fuses')}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'fuses' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            ⚡ Fusíveis
          </button>
          <button
            onClick={() => setActiveTab('lights')}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'lights' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            🚨 Luzes-Espia
          </button>
          <button
            onClick={() => setActiveTab('fluids')}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'fluids' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            🧪 Fluídos
          </button>
          <button
            onClick={() => setActiveTab('tires')}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'tires' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            🛞 Pneus
          </button>
        </div>
      </div>

      {/* Tab 1: Fuses */}
      {activeTab === 'fuses' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              placeholder="Buscar fusível (ex: F12, F36, farol, bomba, buzina, rádio)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-red-500/50 shadow-sm transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {filteredFuses.map(fuse => (
              <div 
                key={fuse.code}
                className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex justify-between items-start gap-3 shadow-sm dark:shadow-none transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono font-black text-zinc-900 dark:text-white text-sm bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 rounded-lg border border-zinc-200 dark:border-zinc-700">
                      {fuse.code}
                    </span>
                    <span className="text-[10px] text-zinc-500 font-semibold bg-zinc-50 dark:bg-zinc-950 px-2 py-0.5 rounded-full border border-zinc-200 dark:border-zinc-800">
                      {fuse.location}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 font-medium leading-tight mt-2">{fuse.circuit}</p>
                </div>

                <span className="text-xs font-black text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-xl border border-amber-500/20 whitespace-nowrap">
                  {fuse.amperage} A
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Warning Lights */}
      {activeTab === 'lights' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredLights.map(light => (
              <div 
                key={light.id}
                className="bg-white dark:bg-zinc-900 p-6 rounded-[28px] border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-sm dark:shadow-none transition-colors"
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                      light.color === 'Vermelha' ? 'bg-red-500/10 text-red-600 dark:text-red-500 border-red-500/20' :
                      light.color === 'Amarelo Âmbar' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' :
                      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                    }`}>
                      {light.color}
                    </span>
                    <span className="font-mono font-bold text-xs text-zinc-500 dark:text-zinc-400">{light.symbol}</span>
                  </div>

                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">{light.name}</h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">{light.description}</p>
                </div>

                <div className="mt-4 bg-zinc-50 dark:bg-zinc-950/80 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
                  <span className="text-[10px] text-red-600 dark:text-red-400 font-bold uppercase block mb-1">Ação Recomendada no Manual:</span>
                  <p className="text-xs text-zinc-800 dark:text-zinc-300">{light.actionRequired}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Fluids */}
      {activeTab === 'fluids' && (
        <div className="bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-[32px] border border-zinc-200 dark:border-zinc-800 space-y-6 shadow-sm dark:shadow-none transition-colors">
          <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-4">Tabela Oficial de Abastecimentos & Capacidades</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-zinc-50 dark:bg-zinc-950/70 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
              <span className="text-xs font-bold text-red-600 dark:text-red-500 uppercase block mb-1">Óleo do Motor 1.4 16V MultiAir</span>
              <p className="text-xl font-black text-zinc-900 dark:text-white">3,7 Litros</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">PETRONAS SELÈNIA K PURE ENERGY 5W30 Sintético (API SL/ACEA C2).</p>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-950/70 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
              <span className="text-xs font-bold text-red-600 dark:text-red-500 uppercase block mb-1">Óleo do Motor 1.4 8V FIRE Flex</span>
              <p className="text-xl font-black text-zinc-900 dark:text-white">2,7 Litros</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">PETRONAS SELÈNIA PERFORMER 15W40 Base Sintética (API SL).</p>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-950/70 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
              <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase block mb-1">Líquido de Arrefecimento (Radiador)</span>
              <p className="text-xl font-black text-zinc-900 dark:text-white">5,0 Litros</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">50% CoolantUP Vermelho Organic OAT + 50% água pura desmineralizada.</p>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-950/70 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase block mb-1">Tanque de Combustível Principal</span>
              <p className="text-xl font-black text-zinc-900 dark:text-white">40 Litros</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">Inclui reserva aproximada de 5,0 Litros (Aviso no painel).</p>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-950/70 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
              <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase block mb-1">Fluido de Freio Hidráulico</span>
              <p className="text-xl font-black text-zinc-900 dark:text-white">0,55 Litros</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">PETRONAS TUTELA TOP 3/S Sintético (Classe DOT 3/4).</p>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-950/70 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase block mb-1">Reservatório de Partida a Frio (Flex)</span>
              <p className="text-xl font-black text-zinc-900 dark:text-white">0,50 Litros</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">Gasolina de alta octanagem (Podium / V-Power Racing).</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Tires Reference */}
      {activeTab === 'tires' && (
        <div className="bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-[32px] border border-zinc-200 dark:border-zinc-800 space-y-6 shadow-sm dark:shadow-none transition-colors">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-bold text-red-600 dark:text-red-500 uppercase tracking-wider bg-red-500/10 px-3 py-0.5 rounded-full border border-red-500/20">
                Pneus Frios (lbf/pol² - psi)
              </span>
              <h3 className="text-xl font-black text-zinc-900 dark:text-white mt-1">Tabela de Calibragem Oficial dos Pneus</h3>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-700 dark:text-zinc-300">
              <thead className="bg-zinc-100 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 uppercase font-bold text-[10px]">
                <tr>
                  <th className="p-3.5 rounded-l-xl">Condição de Carga</th>
                  <th className="p-3.5">Cult 1.4 8V Flex</th>
                  <th className="p-3.5">Sport Air 1.4 16V</th>
                  <th className="p-3.5 rounded-r-xl">Lounge Air 1.4 16V</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60">
                <tr>
                  <td className="p-3.5 font-bold text-zinc-900 dark:text-white">Carga Média - Dianteiro</td>
                  <td className="p-3.5 font-mono text-emerald-600 dark:text-emerald-400 font-bold">32 psi (2,2 kgf/cm²)</td>
                  <td className="p-3.5 font-mono text-emerald-600 dark:text-emerald-400 font-bold">32 psi (2,2 kgf/cm²)</td>
                  <td className="p-3.5 font-mono text-emerald-600 dark:text-emerald-400 font-bold">32 psi (2,2 kgf/cm²)</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-zinc-900 dark:text-white">Carga Média - Traseiro</td>
                  <td className="p-3.5 font-mono text-emerald-600 dark:text-emerald-400 font-bold">29 psi (2,0 kgf/cm²)</td>
                  <td className="p-3.5 font-mono text-emerald-600 dark:text-emerald-400 font-bold">29 psi (2,0 kgf/cm²)</td>
                  <td className="p-3.5 font-mono text-emerald-600 dark:text-emerald-400 font-bold">29 psi (2,0 kgf/cm²)</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-zinc-900 dark:text-white">Carga Completa - Dianteiro</td>
                  <td className="p-3.5 font-mono text-amber-600 dark:text-amber-400 font-bold">35 psi (2,4 kgf/cm²)</td>
                  <td className="p-3.5 font-mono text-amber-600 dark:text-amber-400 font-bold">35 psi (2,4 kgf/cm²)</td>
                  <td className="p-3.5 font-mono text-amber-600 dark:text-amber-400 font-bold">35 psi (2,4 kgf/cm²)</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-zinc-900 dark:text-white">Carga Completa - Traseiro</td>
                  <td className="p-3.5 font-mono text-amber-600 dark:text-amber-400 font-bold">33 psi (2,3 kgf/cm²)</td>
                  <td className="p-3.5 font-mono text-amber-600 dark:text-amber-400 font-bold">33 psi (2,3 kgf/cm²)</td>
                  <td className="p-3.5 font-mono text-amber-600 dark:text-amber-400 font-bold">33 psi (2,3 kgf/cm²)</td>
                </tr>
                <tr className="bg-zinc-50 dark:bg-zinc-950/60">
                  <td className="p-3.5 font-bold text-red-600 dark:text-red-400">Roda de Reserva (Estepe)</td>
                  <td className="p-3.5 font-mono text-red-600 dark:text-red-400 font-bold">40 psi (2,8 kgf/cm²)</td>
                  <td className="p-3.5 font-mono text-red-600 dark:text-red-400 font-bold">40 psi (2,8 kgf/cm²)</td>
                  <td className="p-3.5 font-mono text-red-600 dark:text-red-400 font-bold">40 psi (2,8 kgf/cm²)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-950/70 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 space-y-1">
            <p className="font-bold text-zinc-800 dark:text-zinc-300">Medidas de Pneu Originais:</p>
            <p>• 185/55 R15 82H (Cult / Lounge Air)</p>
            <p>• 195/45 R16 84H (Sport Air / Lounge Opcional)</p>
            <p>• Estepe temporário: S 135/80 B14 (Velocidade máxima de 80 km/h)</p>
          </div>
        </div>
      )}
    </div>
  );
};
