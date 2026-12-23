import React, { useState } from 'react';
import { MaintenancePlanItem, MaintenanceRecord, FuelLog, VehicleDocument } from '../types';
import { OFFICIAL_MAINTENANCE_PLAN } from '../data/fiat500Data';
import { X, Wrench, Fuel, DollarSign, Gauge, Check } from 'lucide-react';

interface QuickLogModalProps {
  isOpen: boolean;
  preselectedPlanItem?: MaintenancePlanItem | null;
  currentKm: number;
  onClose: () => void;
  onSaveRecord: (record: MaintenanceRecord) => void;
  onSaveFuelLog: (log: FuelLog) => void;
  onSaveDocument: (doc: VehicleDocument) => void;
  onUpdateKm: (km: number) => void;
}

export const QuickLogModal: React.FC<QuickLogModalProps> = ({
  isOpen,
  preselectedPlanItem,
  currentKm,
  onClose,
  onSaveRecord,
  onSaveFuelLog,
  onSaveDocument,
  onUpdateKm,
}) => {
  if (!isOpen) return null;

  const [activeType, setActiveTabType] = useState<'service' | 'fuel' | 'doc' | 'km'>(
    preselectedPlanItem ? 'service' : 'service'
  );

  // Service form state
  const [serviceTitle, setServiceTitle] = useState(preselectedPlanItem ? preselectedPlanItem.title : '');
  const [serviceCategory, setServiceCategory] = useState(preselectedPlanItem ? preselectedPlanItem.category : 'Lubrificação & Óleo');
  const [serviceKm, setServiceKm] = useState(currentKm.toString());
  const [serviceDate, setServiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [workshopName, setWorkshopName] = useState('Mopar Service / Concessionária');
  const [partsCost, setPartsCost] = useState(preselectedPlanItem ? preselectedPlanItem.avgCost.toString() : '0');
  const [laborCost, setLaborCost] = useState('80');
  const [serviceNotes, setServiceNotes] = useState('');

  // Fuel form state
  const [fuelLiters, setFuelLiters] = useState('32.0');
  const [fuelPrice, setFuelPrice] = useState('6.29');
  const [fuelType, setFuelType] = useState<'Gasolina Comum' | 'Gasolina Aditivada' | 'Gasolina Premium/Podium' | 'Etanol'>('Gasolina Aditivada');
  const [fuelKm, setFuelKm] = useState(currentKm.toString());
  const [stationName, setStationName] = useState('Posto Shell');

  // Doc form state
  const [docTitle, setDocTitle] = useState('IPVA 2026');
  const [docAmount, setDocAmount] = useState('1120.00');
  const [docDueDate, setDocDueDate] = useState(new Date().toISOString().split('T')[0]);

  // Odometer form state
  const [newKm, setNewKm] = useState(currentKm.toString());

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    const parts = parseFloat(partsCost) || 0;
    const labor = parseFloat(laborCost) || 0;
    const kmVal = parseInt(serviceKm, 10) || currentKm;

    const record: MaintenanceRecord = {
      id: `rec-${Date.now()}`,
      planItemId: preselectedPlanItem?.id,
      title: serviceTitle || 'Manutenção Diversa',
      category: serviceCategory as any,
      date: serviceDate,
      km: kmVal,
      workshopName: workshopName || 'Oficina Mecânica',
      partsCost: parts,
      laborCost: labor,
      totalCost: parts + labor,
      warrantyMonths: 3,
      warrantyExpirationDate: new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
      notes: serviceNotes,
      hasInvoice: true
    };

    onSaveRecord(record);
    if (kmVal > currentKm) {
      onUpdateKm(kmVal);
    }
    onClose();
  };

  const handleSaveFuel = (e: React.FormEvent) => {
    e.preventDefault();
    const liters = parseFloat(fuelLiters) || 0;
    const price = parseFloat(fuelPrice) || 0;
    const kmVal = parseInt(fuelKm, 10) || currentKm;

    const log: FuelLog = {
      id: `fuel-${Date.now()}`,
      date: serviceDate,
      km: kmVal,
      fuelType,
      liters,
      pricePerLiter: price,
      totalCost: liters * price,
      isFullTank: true,
      stationName
    };

    onSaveFuelLog(log);
    if (kmVal > currentKm) {
      onUpdateKm(kmVal);
    }
    onClose();
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(docAmount) || 0;

    const doc: VehicleDocument = {
      id: `doc-${Date.now()}`,
      title: docTitle,
      category: docTitle.toLowerCase().includes('ipva') ? 'IPVA' : docTitle.toLowerCase().includes('seguro') ? 'Seguro' : 'Licenciamento',
      dueDate: docDueDate,
      amount,
      status: 'Pago'
    };

    onSaveDocument(doc);
    onClose();
  };

  const handleSaveKm = (e: React.FormEvent) => {
    e.preventDefault();
    const kmVal = parseInt(newKm, 10);
    if (kmVal) {
      onUpdateKm(kmVal);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-lg rounded-[32px] p-6 shadow-2xl relative my-8 text-zinc-900 dark:text-white transition-colors">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-1">Registrar Atividade Fiat 500</h3>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-5">Adicione manutenções, abastecimentos ou atualize a quilometragem.</p>

        {/* Tab Buttons */}
        <div className="grid grid-cols-4 gap-1.5 p-1 bg-zinc-100 dark:bg-zinc-950 rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => setActiveTabType('service')}
            className={`py-2 text-[11px] font-bold rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer ${
              activeType === 'service' ? 'bg-red-600 text-white shadow-md' : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            Serviço
          </button>
          <button
            type="button"
            onClick={() => setActiveTabType('fuel')}
            className={`py-2 text-[11px] font-bold rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer ${
              activeType === 'fuel' ? 'bg-red-600 text-white shadow-md' : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Fuel className="w-3.5 h-3.5" />
            Tanque
          </button>
          <button
            type="button"
            onClick={() => setActiveTabType('doc')}
            className={`py-2 text-[11px] font-bold rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer ${
              activeType === 'doc' ? 'bg-red-600 text-white shadow-md' : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            Taxas
          </button>
          <button
            type="button"
            onClick={() => setActiveTabType('km')}
            className={`py-2 text-[11px] font-bold rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer ${
              activeType === 'km' ? 'bg-red-600 text-white shadow-md' : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
            KM
          </button>
        </div>

        {/* 1. SERVICE FORM */}
        {activeType === 'service' && (
          <form onSubmit={handleSaveService} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Título do Serviço</label>
              <input
                type="text"
                required
                value={serviceTitle}
                onChange={(e) => setServiceTitle(e.target.value)}
                placeholder="Ex: Troca de Óleo Selènia + Filtros"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Quilometragem (KM)</label>
                <input
                  type="number"
                  required
                  value={serviceKm}
                  onChange={(e) => setServiceKm(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Data</label>
                <input
                  type="date"
                  required
                  value={serviceDate}
                  onChange={(e) => setServiceDate(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Oficina / Mecânico</label>
              <input
                type="text"
                value={workshopName}
                onChange={(e) => setWorkshopName(e.target.value)}
                placeholder="Ex: Mopar Service / Auto Centro"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Custo Peças (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={partsCost}
                  onChange={(e) => setPartsCost(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Custo Mão de Obra (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={laborCost}
                  onChange={(e) => setLaborCost(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Observações do Serviço</label>
              <textarea
                value={serviceNotes}
                onChange={(e) => setServiceNotes(e.target.value)}
                placeholder="Códigos das peças, garantia ou observações do mecânico..."
                rows={2}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-red-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-2xl transition-all shadow-lg shadow-red-600/30 active:scale-95 flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Salvar Registro de Serviço
            </button>
          </form>
        )}

        {/* 2. FUEL FORM */}
        {activeType === 'fuel' && (
          <form onSubmit={handleSaveFuel} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Litros (L)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={fuelLiters}
                  onChange={(e) => setFuelLiters(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Preço / Litro (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={fuelPrice}
                  onChange={(e) => setFuelPrice(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Tipo de Combustível</label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value as any)}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500 cursor-pointer"
              >
                <option value="Gasolina Aditivada">Gasolina Aditivada</option>
                <option value="Gasolina Premium/Podium">Gasolina Premium / Podium (Alt. Octanagem)</option>
                <option value="Gasolina Comum">Gasolina Comum C</option>
                <option value="Etanol">Etanol Flex</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">KM Atual</label>
                <input
                  type="number"
                  required
                  value={fuelKm}
                  onChange={(e) => setFuelKm(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Posto</label>
                <input
                  type="text"
                  value={stationName}
                  onChange={(e) => setStationName(e.target.value)}
                  placeholder="Ex: Posto Shell / BR"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800 flex justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <span>Total do Abastecimento:</span>
              <span>R$ {((parseFloat(fuelLiters) || 0) * (parseFloat(fuelPrice) || 0)).toFixed(2)}</span>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-2xl transition-all shadow-lg shadow-red-600/30 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Salvar Abastecimento
            </button>
          </form>
        )}

        {/* 3. DOC FORM */}
        {activeType === 'doc' && (
          <form onSubmit={handleSaveDoc} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Descrição do Documento/Taxa</label>
              <input
                type="text"
                required
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="Ex: IPVA 2026 / Licenciamento / Seguro"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={docAmount}
                  onChange={(e) => setDocAmount(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Data do Pagamento</label>
                <input
                  type="date"
                  required
                  value={docDueDate}
                  onChange={(e) => setDocDueDate(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-2xl transition-all shadow-lg shadow-red-600/30 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Salvar Taxa / Documento
            </button>
          </form>
        )}

        {/* 4. KM FORM */}
        {activeType === 'km' && (
          <form onSubmit={handleSaveKm} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Nova Quilometragem do Painel (KM)</label>
              <input
                type="number"
                required
                value={newKm}
                onChange={(e) => setNewKm(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 text-2xl font-black text-center text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
              />
              <p className="text-[11px] text-zinc-500 mt-2 text-center">
                Atualize o odômetro do veículo para recalcular os próximos prazos do plano oficial Fiat.
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-2xl transition-all shadow-lg shadow-red-600/30 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Atualizar Odômetro
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
