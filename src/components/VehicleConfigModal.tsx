import React, { useState } from 'react';
import { VehicleProfile, Fiat500Model, TransmissionType } from '../types';
import { X, Car, Settings, Check, ShieldAlert } from 'lucide-react';

interface VehicleConfigModalProps {
  isOpen: boolean;
  vehicle: VehicleProfile;
  onClose: () => void;
  onSaveVehicle: (updated: VehicleProfile) => void;
}

export const VehicleConfigModal: React.FC<VehicleConfigModalProps> = ({
  isOpen,
  vehicle,
  onClose,
  onSaveVehicle,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState(vehicle.name);
  const [model, setModel] = useState<Fiat500Model>(vehicle.model);
  const [year, setYear] = useState(vehicle.year.toString());
  const [color, setColor] = useState(vehicle.color);
  const [licensePlate, setLicensePlate] = useState(vehicle.licensePlate);
  const [transmission, setTransmission] = useState<TransmissionType>(vehicle.transmission);
  const [isSevereUsage, setIsSevereUsage] = useState(vehicle.isSevereUsage);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveVehicle({
      ...vehicle,
      name,
      model,
      year: parseInt(year, 10) || 2013,
      color,
      licensePlate,
      transmission,
      isSevereUsage
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-[32px] p-6 shadow-2xl relative my-8 text-zinc-900 dark:text-white transition-colors">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-red-600/10 dark:bg-red-600/20 text-red-600 dark:text-red-500 rounded-2xl flex items-center justify-center font-bold">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Configurações do Fiat 500</h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Ajuste o modelo exato e condições de uso.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Nome do Veículo</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Versão / Modelo Fiat 500</label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value as Fiat500Model)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500 cursor-pointer"
            >
              <option value="Cult 1.4 8V Flex">Cult 1.4 8V Flex (85/88cv)</option>
              <option value="Sport Air 1.4 16V Gasolina">Sport Air 1.4 16V MultiAir (105cv)</option>
              <option value="Lounge Air 1.4 16V Gasolina">Lounge Air 1.4 16V MultiAir (105cv)</option>
              <option value="Gucci Air 1.4 16V">Gucci Edition 1.4 16V</option>
              <option value="Abarth 1.4 Turbo">Abarth 1.4 Turbo (167cv)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Ano Fabricação</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Placa</label>
              <input
                type="text"
                value={licensePlate}
                onChange={(e) => setLicensePlate(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Câmbio / Transmissão</label>
            <select
              value={transmission}
              onChange={(e) => setTransmission(e.target.value as TransmissionType)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500 cursor-pointer"
            >
              <option value="Manual 5 Marchas">Manual 5 Marchas</option>
              <option value="Manual 6 Marchas">Manual 6 Marchas</option>
              <option value="Automático 6 Marchas">Automático 6 Marchas (AISIN)</option>
              <option value="Dualogic 5 Marchas">Dualogic 5 Marchas Automatizado</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Cor da Carroceria</label>
            <input
              type="text"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Severe Usage Toggle */}
          <div className="bg-zinc-50 dark:bg-zinc-950 p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span className="font-bold text-zinc-900 dark:text-white">Uso em Condição Severa</span>
              </div>

              <input
                type="checkbox"
                checked={isSevereUsage}
                onChange={(e) => setIsSevereUsage(e.target.checked)}
                className="w-4 h-4 accent-red-600 rounded cursor-pointer"
              />
            </div>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Marque se o veículo roda predominantemente em trânsito urbano anda-e-para, trajetos curtos (&lt;8 km) ou locais com poeira. A Fiat recomenda reduzir a troca de óleo para <strong>7.500 km / 6 meses</strong>.
            </p>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-2xl transition-all shadow-lg shadow-red-600/30 active:scale-95 flex items-center justify-center gap-2 mt-2 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Salvar Configurações
          </button>
        </form>
      </div>
    </div>
  );
};
