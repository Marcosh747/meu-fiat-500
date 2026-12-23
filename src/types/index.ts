export type Fiat500Model = 'Cult 1.4 8V Flex' | 'Sport Air 1.4 16V Gasolina' | 'Lounge Air 1.4 16V Gasolina' | 'Gucci Air 1.4 16V' | 'Abarth 1.4 Turbo';
export type TransmissionType = 'Manual 5 Marchas' | 'Manual 6 Marchas' | 'Automático 6 Marchas' | 'Dualogic 5 Marchas';

export interface VehicleProfile {
  id: string;
  name: string;
  model: Fiat500Model;
  year: number;
  color: string;
  licensePlate: string;
  vin: string;
  transmission: TransmissionType;
  currentKm: number;
  annualAvgKm: number;
  isSevereUsage: boolean; // short trips <8km, heavy traffic, dust
  coldStartFuelDate?: string; // for Flex versions
  lastTireRotationKm?: number;
  lastAlignmentKm?: number;
  imagePath?: string;
}

export type MaintenanceCategory = 
  | 'Lubrificação & Óleo' 
  | 'Filtros' 
  | 'Freios' 
  | 'Motor & Ignição' 
  | 'Transmissão' 
  | 'Arrefecimento' 
  | 'Suspensão & Direção' 
  | 'Pneus & Rodas' 
  | 'Elétrica & Bateria' 
  | 'Ar-condicionado' 
  | 'Iluminação' 
  | 'Estética & Limpeza' 
  | 'Documentos & Taxas';

export type PriorityLevel = 'Alta' | 'Média' | 'Baixa';
export type ItemStatus = 'Pendente' | 'Próximo' | 'Crítico' | 'Em Dia';

export interface MaintenancePlanItem {
  id: string;
  title: string;
  category: MaintenanceCategory;
  description: string;
  intervalKm: number;
  intervalMonths: number;
  severeIntervalKm?: number;
  fiatPartCode?: string;
  recommendedBrands?: string[];
  recommendedSpecs?: string;
  avgCost: number;
  priority: PriorityLevel;
  manualReference?: string; // e.g. "Página D-3 do Manual"
  notes?: string;
}

export interface MaintenanceRecord {
  id: string;
  planItemId?: string;
  title: string;
  category: MaintenanceCategory;
  date: string; // YYYY-MM-DD
  km: number;
  workshopName: string;
  mechanicName?: string;
  partsCost: number;
  laborCost: number;
  totalCost: number;
  partsUsed?: {
    name: string;
    partCode?: string;
    brand?: string;
    quantity: number;
    unitPrice: number;
  }[];
  warrantyMonths?: number;
  warrantyExpirationDate?: string;
  notes?: string;
  hasInvoice?: boolean;
}

export interface FiatPartItem {
  id: string;
  name: string;
  category: MaintenanceCategory;
  fiatCode: string;
  parallelCodes?: { brand: string; code: string }[];
  recommendedBrands: string[];
  compatibility: string[];
  avgPrice: number;
  lifespanKm?: number;
  lifespanMonths?: number;
  description: string;
  manualNotes?: string;
  imageUrl?: string;
}

export interface ExpenseRecord {
  id: string;
  title: string;
  category: 'Manutenção' | 'Peças' | 'Abastecimento' | 'Documentos' | 'Estética' | 'Acessórios' | 'Outros';
  date: string;
  amount: number;
  km?: number;
  notes?: string;
}

export interface FuelLog {
  id: string;
  date: string;
  km: number;
  fuelType: 'Gasolina Comum' | 'Gasolina Aditivada' | 'Gasolina Premium/Podium' | 'Etanol';
  liters: number;
  pricePerLiter: number;
  totalCost: number;
  isFullTank: boolean;
  stationName?: string;
  calculatedKmL?: number;
}

export interface VehicleDocument {
  id: string;
  title: string; // e.g. "IPVA 2026", "Licenciamento", "Seguro Porto Seguro"
  category: 'IPVA' | 'Licenciamento' | 'Seguro' | 'Inspeção' | 'Outro';
  dueDate: string;
  amount: number;
  status: 'Pago' | 'Pendente' | 'A Vencer';
  notes?: string;
}

export interface FuseInfo {
  code: string; // e.g. F12
  amperage: number; // e.g. 15
  location: 'Vão do Motor' | 'Painel de Instrumentos';
  circuit: string; // e.g. "Alimentação do farol baixo lado direito"
}

export interface WarningLightInfo {
  id: string;
  symbol: string; // icon or code name
  name: string;
  color: 'Vermelha' | 'Amarelo Âmbar' | 'Verde' | 'Azul';
  description: string;
  actionRequired: string;
}
