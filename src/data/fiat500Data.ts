import { 
  MaintenancePlanItem, 
  FiatPartItem, 
  VehicleProfile, 
  FuseInfo, 
  WarningLightInfo, 
  MaintenanceRecord, 
  FuelLog, 
  VehicleDocument 
} from '../types';

export const DEFAULT_VEHICLE: VehicleProfile = {
  id: 'fiat-500-primary',
  name: 'Cinquecento',
  model: 'Sport Air 1.4 16V Gasolina',
  year: 2013,
  color: 'Vermelho Rosso Passione',
  licensePlate: 'FT-50013',
  vin: '301.J22.0.123456',
  transmission: 'Manual 6 Marchas',
  currentKm: 54230,
  annualAvgKm: 12000,
  isSevereUsage: true, // Urban heavy traffic
  coldStartFuelDate: '2026-05-15',
  lastTireRotationKm: 50000,
  lastAlignmentKm: 50000
};

export const OFFICIAL_MAINTENANCE_PLAN: MaintenancePlanItem[] = [
  {
    id: 'm-oil-filter',
    title: 'Troca de Óleo do Motor e Filtro de Óleo',
    category: 'Lubrificação & Óleo',
    description: 'Substituição do óleo lubrificante do cárter e do elemento filtrante. Lubrificação crítica para preservação do sistema MultiAir (1.4 16V) e cabeçote 8V.',
    intervalKm: 15000,
    intervalMonths: 12,
    severeIntervalKm: 7500,
    fiatPartCode: '46796687 (8V) / 50000000 (16V)',
    recommendedBrands: ['PETRONAS SELÈNIA', 'Mopar'],
    recommendedSpecs: '1.4 16V: SELÈNIA K PURE ENERGY 5W30 Sintético (API SL/ACEA A1/B1). 1.4 8V: SELÈNIA PERFORMER 15W40 Base Sintética.',
    avgCost: 280,
    priority: 'Alta',
    manualReference: 'Manual pág. D-4, D-5 e E-14',
    notes: 'EM USO SEVERO (trânsito urbano anda-e-para, trajetos curtos <8km): trocar a cada 7.500 km ou 6 meses. NUNCA adicione aditivos suplementares.'
  },
  {
    id: 'm-air-filter',
    title: 'Troca do Filtro de Ar do Motor',
    category: 'Filtros',
    description: 'Substituição do elemento filtrante de ar de admissão do motor para garantir mistura ar-combustível correta.',
    intervalKm: 15000,
    intervalMonths: 12,
    severeIntervalKm: 7500,
    fiatPartCode: '51833230',
    recommendedBrands: ['Tecfil', 'Mann-Filter', 'Fram', 'Mopar'],
    recommendedSpecs: 'Elemento filtrante de papel sanfonado específico para caixa de ar Fiat 500 1.4.',
    avgCost: 65,
    priority: 'Média',
    manualReference: 'Manual pág. D-3 e D-13',
    notes: 'Inspecione visualmente a cada 500 km em estradas de poeira ou areia.'
  },
  {
    id: 'm-cabin-filter',
    title: 'Troca do Filtro Antipólen (Cabine/Ar-condicionado)',
    category: 'Filtros',
    description: 'Substituição do filtro de cabine e carvão ativado para purificação do ar condicionado e eliminação de odores e poeira.',
    intervalKm: 15000,
    intervalMonths: 12,
    severeIntervalKm: 7500,
    fiatPartCode: '51854817',
    recommendedBrands: ['Mann-Filter', 'Tecfil', 'Bosch', 'Mopar'],
    recommendedSpecs: 'Filtro com camada de carvão ativado contra alérgenos.',
    avgCost: 75,
    priority: 'Média',
    manualReference: 'Manual pág. D-3 e D-13',
    notes: 'Ajuda a prevenir o mau cheiro do sistema de climatização.'
  },
  {
    id: 'm-spark-plugs',
    title: 'Troca das Velas de Ignição e Checagem dos Cabos',
    category: 'Motor & Ignição',
    description: 'Substituição do jogo de velas de ignição e verificação visual do estado dos cabos e bobinas.',
    intervalKm: 30000,
    intervalMonths: 24,
    fiatPartCode: '55210685 (NGK ZKR7A-10 / IKR9F8)',
    recommendedBrands: ['NGK', 'Bosch', 'Mopar'],
    recommendedSpecs: '1.4 8V: NGK ZKR7A-10. 1.4 16V MultiAir: NGK IKR9F8 (Iridium).',
    avgCost: 220,
    priority: 'Alta',
    manualReference: 'Manual pág. D-3 e D-22',
    notes: 'A limpeza e o grau térmico exato das velas são decisivos para a eficiência do motor e contenção de emissões.'
  },
  {
    id: 'm-brake-fluid',
    title: 'Substituição do Fluido de Freios',
    category: 'Freios',
    description: 'Troca completa do fluido de freios hidráulico. O fluido é higroscópico (absorve umidade) e perde ponto de ebulição.',
    intervalKm: 45000,
    intervalMonths: 24,
    fiatPartCode: 'TUTELA TOP 3/S',
    recommendedBrands: ['PETRONAS TUTELA', 'Varga', 'Bosch'],
    recommendedSpecs: 'Fluido Sintético Classe DOT 3 / DOT 4 SAE J 1703 (0,55 Litros).',
    avgCost: 120,
    priority: 'Alta',
    manualReference: 'Manual pág. D-3, D-11 e E-14',
    notes: 'MANDATÓRIO a cada 24 meses independentemente da quilometragem percorrida.'
  },
  {
    id: 'm-timing-belt',
    title: 'Troca da Correia Dentada e Rolamento Tensor',
    category: 'Motor & Ignição',
    description: 'Substituição da correia dentada de distribuição do motor e do rolamento esticador tensor.',
    intervalKm: 60000,
    intervalMonths: 36,
    fiatPartCode: '55223431 / 55223432',
    recommendedBrands: ['Dayco', 'Gates', 'Contitech', 'Mopar'],
    recommendedSpecs: 'Kit distribuição completo HNBR de alta resistência térmica.',
    avgCost: 580,
    priority: 'Alta',
    manualReference: 'Manual pág. D-3 e D-5',
    notes: 'Troca a cada 60.000 km ou no máximo 3 anos. O rompimento da correia causa danos severos no motor.'
  },
  {
    id: 'm-aux-belt',
    title: 'Troca das Correias dos Órgãos Auxiliares',
    category: 'Motor & Ignição',
    description: 'Substituição das correias poli-V do alternador e do compressor do ar-condicionado.',
    intervalKm: 60000,
    intervalMonths: 36,
    fiatPartCode: '55217983',
    recommendedBrands: ['Dayco', 'Gates', 'Contitech'],
    recommendedSpecs: 'Correia de acessórios Poly-V com revestimento ePDM.',
    avgCost: 140,
    priority: 'Média',
    manualReference: 'Manual pág. D-3',
    notes: 'Inspecione o estado a cada revisão de 15.000 km.'
  },
  {
    id: 'm-coolant',
    title: 'Troca do Líquido de Arrefecimento (Radiador)',
    category: 'Arrefecimento',
    description: 'Limpeza do sistema e substituição do aditivo do radiador por mistura 50% CoolantUP Vermelho e 50% água pura.',
    intervalKm: 45000,
    intervalMonths: 24,
    fiatPartCode: 'Paraflu / CoolantUP Vermelho',
    recommendedBrands: ['PETRONAS Paraflu', 'CoolantUP'],
    recommendedSpecs: 'Fluido concentrado OAT (Organic Acid Technology) cor Vermelha. Volume: 5,0 Litros da mistura.',
    avgCost: 190,
    priority: 'Alta',
    manualReference: 'Manual pág. D-5, D-10 e E-14',
    notes: 'NUNCA misture com aditivo verde (inorgânico). A mistura altera as propriedades anticorrosivas.'
  },
  {
    id: 'm-brake-pads',
    title: 'Inspeção e Troca das Pastilhas e Discos de Freio',
    category: 'Freios',
    description: 'Verificação do desgaste das pastilhas dianteiras e traseiras e espessura dos discos ventilados.',
    intervalKm: 15000,
    intervalMonths: 12,
    fiatPartCode: '7087093 (Dianteiras) / 7087094 (Traseiras)',
    recommendedBrands: ['Fras-le', 'Cobreq', 'Bosch', 'Brembo'],
    recommendedSpecs: 'Dianteiros: disco ventilado. Traseiros: disco sólido.',
    avgCost: 320,
    priority: 'Alta',
    manualReference: 'Manual pág. D-2 e E-6',
    notes: 'Se a espessura da pastilha for inferior a 5 mm, substitua imediatamente.'
  },
  {
    id: 'm-tire-rotation',
    title: 'Rodízio de Pneus, Alinhamento e Balanceamento',
    category: 'Pneus & Rodas',
    description: 'Rodízio dos pneus do mesmo lado (sem cruzar lado direito com esquerdo), alinhamento de direção e balanceamento de rodas.',
    intervalKm: 10000,
    intervalMonths: 12,
    fiatPartCode: '185/55 R15 (Cult/Lounge) ou 195/45 R16 (Sport)',
    recommendedBrands: ['Pirelli', 'Continental', 'Michelin', 'Bridgestone'],
    recommendedSpecs: 'Mantenha o sentido de rotação. Pressão normal: 32 psi dianteiro / 29 psi traseiro. Carga completa: 35/33 psi.',
    avgCost: 180,
    priority: 'Média',
    manualReference: 'Manual pág. D-24, D-26 e E-9',
    notes: 'NÃO efetue rodízio cruzado! Mantenha os pneus do mesmo lado do veículo para não inverter o sentido de rotação.'
  },
  {
    id: 'm-cold-start',
    title: 'Manutenção do Reservatório de Partida a Frio (Flex)',
    category: 'Lubrificação & Óleo',
    description: 'Renovação do combustível do reservatório de partida a frio de 0,5L para evitar gasolina envelhecida/gormada.',
    intervalKm: 15000,
    intervalMonths: 3,
    fiatPartCode: 'Reservatório Partida a Frio 0,5L',
    recommendedBrands: ['Petrobras Podium (Ron 95)', 'Shell V-Power Racing'],
    recommendedSpecs: 'Abasteça preferencialmente com gasolina de alta octanagem (Podium / V-Power Racing).',
    avgCost: 30,
    priority: 'Média',
    manualReference: 'Manual pág. D-12 e E-14',
    notes: 'Substitua o combustível do reservatório a cada 3 meses se não for consumido.'
  },
  {
    id: 'm-gearbox-oil',
    title: 'Substituição do Óleo da Caixa de Câmbio / Transmissão',
    category: 'Transmissão',
    description: 'Verificação do nível e troca do fluido da caixa de câmbio mecânica ou transmissão automática 6 marchas / Dualogic.',
    intervalKm: 120000,
    intervalMonths: 60,
    fiatPartCode: 'TUTELA TRANSMISSION GEARTECH / GI/VI',
    recommendedBrands: ['PETRONAS TUTELA'],
    recommendedSpecs: 'Câmbio manual: TUTELA GEARTECH 75W85 (1,5L). Câmbio Automático: TUTELA GI/VI (2,6L).',
    avgCost: 350,
    priority: 'Média',
    manualReference: 'Manual pág. D-3 e E-14',
    notes: 'Verifique o nível da caixa a cada 45.000 km.'
  }
];

export const FIAT_500_PARTS_CATALOG: FiatPartItem[] = [
  {
    id: 'p-oil-16v',
    name: 'Óleo Selènia K Pure Energy 5W30 Sintético (1L)',
    category: 'Lubrificação & Óleo',
    fiatCode: 'SEL-5W30-KPE',
    parallelCodes: [{ brand: 'Petronas', code: '70263E18BR' }, { brand: 'Mopar', code: '68218920AC' }],
    recommendedBrands: ['Petronas Selènia', 'Mopar'],
    compatibility: ['Sport Air 1.4 16V', 'Lounge Air 1.4 16V', 'Cabrio 1.4 16V', 'Abarth 1.4 Turbo'],
    avgPrice: 62.00,
    lifespanKm: 15000,
    lifespanMonths: 12,
    description: 'Lubrificante 100% sintético homologado Fiat para motores MultiAir 1.4 16V. Essencial para acionamento eletro-hidráulico das válvulas MultiAir.',
    manualNotes: 'Capacidade do cárter com filtro: 3,7 Litros (1.4 16V). Especificação FIAT 9.55535-S1 / ACEA C2.'
  },
  {
    id: 'p-oil-8v',
    name: 'Óleo Selènia Performer 15W40 Base Sintética (1L)',
    category: 'Lubrificação & Óleo',
    fiatCode: 'SEL-15W40-PERF',
    parallelCodes: [{ brand: 'Petronas', code: '70014E18BR' }],
    recommendedBrands: ['Petronas Selènia'],
    compatibility: ['Cult 1.4 8V Flex'],
    avgPrice: 42.00,
    lifespanKm: 15000,
    lifespanMonths: 12,
    description: 'Lubrificante de base sintética de alta performance recomendado para o motor FIRE 1.4 8V Flex.',
    manualNotes: 'Capacidade do cárter com filtro: 2,7 Litros (1.4 8V Flex). Especificação FIAT 9.55535.'
  },
  {
    id: 'p-oil-filter',
    name: 'Filtro de Óleo do Motor Fiat 500',
    category: 'Filtros',
    fiatCode: '46796687 / 50000000',
    parallelCodes: [{ brand: 'Tecfil', code: 'PEL108' }, { brand: 'Mann', code: 'HU 713/1 x' }, { brand: 'Fram', code: 'CH9584' }],
    recommendedBrands: ['Mopar', 'Mann-Filter', 'Tecfil', 'Bosch'],
    compatibility: ['Cult 1.4 8V Flex', 'Sport Air 1.4 16V', 'Lounge Air 1.4 16V'],
    avgPrice: 38.00,
    lifespanKm: 15000,
    lifespanMonths: 12,
    description: 'Elemento filtrante ecologicamente correto do óleo do motor.',
    manualNotes: 'Troque sempre junto com o óleo do motor.'
  },
  {
    id: 'p-air-filter',
    name: 'Filtro de Ar de Admissão',
    category: 'Filtros',
    fiatCode: '51833230',
    parallelCodes: [{ brand: 'Tecfil', code: 'ARL1038' }, { brand: 'Mann', code: 'C 22 015' }],
    recommendedBrands: ['Mann-Filter', 'Tecfil', 'Mopar'],
    compatibility: ['Cult 1.4 8V', 'Sport Air 1.4 16V', 'Lounge Air 1.4 16V'],
    avgPrice: 58.00,
    lifespanKm: 15000,
    lifespanMonths: 12,
    description: 'Filtro de ar do motor de alta retenção de partículas.',
    manualNotes: 'Retire e limpe com ar comprimido se rodar em estradas com poeira.'
  },
  {
    id: 'p-cabin-filter',
    name: 'Filtro de Ar Condicionado (Cabine com Carvão Ativado)',
    category: 'Filtros',
    fiatCode: '51854817',
    parallelCodes: [{ brand: 'Tecfil', code: 'ACP120' }, { brand: 'Mann', code: 'CUK 20006' }],
    recommendedBrands: ['Mann-Filter', 'Tecfil', 'Bosch'],
    compatibility: ['Todas as versões do Fiat 500 (2009-2018)'],
    avgPrice: 65.00,
    lifespanKm: 15000,
    lifespanMonths: 12,
    description: 'Filtro antipólen e antibactéria de cabine com camada ativada.',
    manualNotes: 'Localizado no alojamento interno sob o painel do lado do passageiro.'
  },
  {
    id: 'p-spark-plug-16v',
    name: 'Jogo de Velas Iridium NGK IKR9F8 (1.4 16V MultiAir)',
    category: 'Motor & Ignição',
    fiatCode: '55210685 / IKR9F8',
    parallelCodes: [{ brand: 'NGK', code: 'IKR9F8' }, { brand: 'Bosch', code: '0242140514' }],
    recommendedBrands: ['NGK Iridium', 'Mopar'],
    compatibility: ['Sport Air 1.4 16V', 'Lounge Air 1.4 16V', 'Cabrio 1.4 16V'],
    avgPrice: 240.00,
    lifespanKm: 30000,
    lifespanMonths: 24,
    description: 'Jogo com 4 velas Iridium originais de eletrodo fino especiais para ignição perfeita do MultiAir.',
    manualNotes: 'Torque de aperto: 18 Nm. Grau térmico rigoroso do fabricante.'
  },
  {
    id: 'p-timing-kit',
    name: 'Kit Correia Dentada e Tensor Dayco/Gates',
    category: 'Motor & Ignição',
    fiatCode: '55223431',
    parallelCodes: [{ brand: 'Dayco', code: 'KST222' }, { brand: 'Gates', code: 'KS204' }, { brand: 'Contitech', code: 'CT1049K1' }],
    recommendedBrands: ['Dayco', 'Gates', 'Contitech'],
    compatibility: ['Cult 1.4 8V Flex', 'Sport Air 1.4 16V'],
    avgPrice: 320.00,
    lifespanKm: 60000,
    lifespanMonths: 36,
    description: 'Kit de distribuição composto por correia dentada reforçada em HNBR e polia tensionadora rolamentada.',
    manualNotes: 'Troque impreterivelmente aos 60.000 km ou 3 anos.'
  },
  {
    id: 'p-front-brake-pads',
    name: 'Jogo Pastilhas de Freio Dianteiras Fras-le / Bosch',
    category: 'Freios',
    fiatCode: '7087093',
    parallelCodes: [{ brand: 'Fras-le', code: 'PD/1092' }, { brand: 'Cobreq', code: 'N-1481' }, { brand: 'Bosch', code: '0986BB0872' }],
    recommendedBrands: ['Fras-le', 'Cobreq', 'Bosch', 'Brembo'],
    compatibility: ['Todas as versões Fiat 500 1.4'],
    avgPrice: 165.00,
    lifespanKm: 30000,
    description: 'Pastilhas de freio dianteiras compostas com maciez e baixo nível de ruído e poeira.',
    manualNotes: 'Substitua quando o indicador de desgaste ou espessura estiver abaixo de 5mm.'
  },
  {
    id: 'p-coolant-paraflu',
    name: 'Aditivo para Radiador Paraflu / CoolantUP Vermelho (1L)',
    category: 'Arrefecimento',
    fiatCode: 'COOLANT-UP-RED',
    parallelCodes: [{ brand: 'Petronas', code: '7083693' }],
    recommendedBrands: ['PETRONAS Paraflu', 'CoolantUP'],
    compatibility: ['Todas as versões Fiat 500'],
    avgPrice: 48.00,
    lifespanKm: 45000,
    lifespanMonths: 24,
    description: 'Protetor e anticongelante concentrado OAT com pacote inibidor orgânico anticorrosão.',
    manualNotes: 'Misture obrigatoriamente em 50% de aditivo e 50% de água desmineralizada.'
  },
  {
    id: 'p-brake-fluid',
    name: 'Fluido de Freio Tutela TOP 3/S DOT 3/4 (500ml)',
    category: 'Freios',
    fiatCode: 'TUTELA-TOP3S',
    parallelCodes: [{ brand: 'Petronas', code: '7083541' }],
    recommendedBrands: ['PETRONAS Tutela'],
    compatibility: ['Todas as versões Fiat 500'],
    avgPrice: 35.00,
    lifespanMonths: 24,
    description: 'Fluido de freios sintético de alta temperatura e proteção antibolhas por fervura.',
    manualNotes: 'Troca recomendada a cada 2 anos.'
  },
  {
    id: 'p-battery-60ah',
    name: 'Bateria Moura 60Ah M60GD / Magneti Marelli',
    category: 'Elétrica & Bateria',
    fiatCode: 'BAT-60AH-500',
    parallelCodes: [{ brand: 'Moura', code: 'M60GD' }, { brand: 'Heliar', code: 'HG60DD' }],
    recommendedBrands: ['Moura', 'Heliar', 'Magneti Marelli'],
    compatibility: ['Todas as versões Fiat 500'],
    avgPrice: 490.00,
    lifespanMonths: 36,
    description: 'Bateria 12V 60Ah de alta capacidade de partida (450A EN) com encaixe perfeito no compartimento do Fiat 500 com capa térmica.',
    manualNotes: 'Mantenha sempre a capa térmica original para proteger a bateria do calor do motor.'
  }
];

export const FUSE_BOX_DATA: FuseInfo[] = [
  // Vão do Motor
  { code: 'F01', amperage: 60, location: 'Vão do Motor', circuit: 'Alimentação para o Body Computer / Central' },
  { code: 'F02', amperage: 20, location: 'Vão do Motor', circuit: 'Alimentação do amplificador de áudio (Interscope)' },
  { code: 'F03', amperage: 20, location: 'Vão do Motor', circuit: '+30 Comutador de ignição' },
  { code: 'F04', amperage: 40, location: 'Vão do Motor', circuit: 'Alimentação central de Freios ABS (bomba)' },
  { code: 'F05', amperage: 70, location: 'Vão do Motor', circuit: 'Alimentação da Direção Elétrica Dualdrive' },
  { code: 'F06', amperage: 30, location: 'Vão do Motor', circuit: 'Eletroventilador do radiador (1ª velocidade)' },
  { code: 'F07', amperage: 40, location: 'Vão do Motor', circuit: 'Eletroventilador do radiador (2ª velocidade)' },
  { code: 'F08', amperage: 40, location: 'Vão do Motor', circuit: 'Eletroventilador da caixa de ar' },
  { code: 'F09', amperage: 10, location: 'Vão do Motor', circuit: 'Bomba e eletroválvula da partida a frio (Flex)' },
  { code: 'F10', amperage: 10, location: 'Vão do Motor', circuit: 'Buzina' },
  { code: 'F11', amperage: 15, location: 'Vão do Motor', circuit: 'Sonda lambda / eletroválvula do canister' },
  { code: 'F14', amperage: 15, location: 'Vão do Motor', circuit: 'Farol alto (Relé T02)' },
  { code: 'F15', amperage: 15, location: 'Vão do Motor', circuit: 'Acendedor de cigarros e tomada de corrente 12V' },
  { code: 'F16', amperage: 7.5, location: 'Vão do Motor', circuit: '+15 Para central de injeção eletrônica e câmbio Dualogic' },
  { code: 'F17', amperage: 25, location: 'Vão do Motor', circuit: 'Bicos injetores e bobinas de ignição' },
  { code: 'F18', amperage: 15, location: 'Vão do Motor', circuit: 'Alimentação central de injeção eletrônica (1.4)' },
  { code: 'F19', amperage: 7.5, location: 'Vão do Motor', circuit: 'Compressor do Ar-condicionado' },
  { code: 'F21', amperage: 15, location: 'Vão do Motor', circuit: 'Bomba de combustível elétrica (tanque)' },
  { code: 'F23', amperage: 20, location: 'Vão do Motor', circuit: 'Alimentação válvulas do módulo ABS' },
  { code: 'F30', amperage: 15, location: 'Vão do Motor', circuit: 'Faróis de neblina' },
  { code: 'F82', amperage: 30, location: 'Vão do Motor', circuit: 'Motor do Teto Solar Sky Wind' },
  { code: 'F83', amperage: 30, location: 'Vão do Motor', circuit: 'Bomba hidráulica do câmbio Dualogic' },
  { code: 'F84', amperage: 10, location: 'Vão do Motor', circuit: 'Central do Câmbio Automático 6 marchas' },
  { code: 'F85', amperage: 30, location: 'Vão do Motor', circuit: 'Desembaçador do vidro traseiro (Térmico)' },
  // Painel de Instrumentos
  { code: 'F12', amperage: 15, location: 'Painel de Instrumentos', circuit: 'Alimentação do farol baixo lado direito' },
  { code: 'F13', amperage: 15, location: 'Painel de Instrumentos', circuit: 'Alimentação do farol baixo lado esquerdo e alinhamento' },
  { code: 'F31', amperage: 7.5, location: 'Painel de Instrumentos', circuit: 'Tomada de correntes / Acendedor' },
  { code: 'F32', amperage: 7.5, location: 'Painel de Instrumentos', circuit: 'Plafoniera interna (luz teto) e luz do porta-malas' },
  { code: 'F36', amperage: 15, location: 'Painel de Instrumentos', circuit: 'Autorrádio, Blue&Me, Tomada OBD-II, Monitoramento de pressão de pneus' },
  { code: 'F38', amperage: 25, location: 'Painel de Instrumentos', circuit: 'Sistema de trava elétrica das portas' },
  { code: 'F43', amperage: 20, location: 'Painel de Instrumentos', circuit: 'Lavador do para-brisa e do vidro traseiro' },
  { code: 'F47', amperage: 20, location: 'Painel de Instrumentos', circuit: 'Vidro elétrico lado motorista' },
  { code: 'F48', amperage: 20, location: 'Painel de Instrumentos', circuit: 'Vidro elétrico lado passageiro' },
  { code: 'F49', amperage: 7.5, location: 'Painel de Instrumentos', circuit: 'Iluminação interna dos botões e iluminação do painel' },
  { code: 'F50', amperage: 7.5, location: 'Painel de Instrumentos', circuit: 'Central de Airbags e pré-tensionadores' },
  { code: 'F51', amperage: 10, location: 'Painel de Instrumentos', circuit: 'Retrovisores elétricos, interruptores de freio e embreagem' },
  { code: 'F53', amperage: 10, location: 'Painel de Instrumentos', circuit: 'Quadro de instrumentos principal (Display My Car Fiat)' }
];

export const WARNING_LIGHTS_DATA: WarningLightInfo[] = [
  {
    id: 'wl-engine',
    symbol: 'U / Engine',
    name: 'Avaria no Sistema de Controle do Motor / OBD',
    color: 'Amarelo Âmbar',
    description: 'Indica anomalia no sistema de injeção/ignição ou emissões de escape. Se piscar, indica possível dano no catalisador.',
    actionRequired: 'Reduza a velocidade imediatamente e evite exigir alto torque do motor. Procure assistência técnica.'
  },
  {
    id: 'wl-oil-press',
    symbol: 'v / Oil',
    name: 'Insuficiente Pressão de Óleo do Motor',
    color: 'Vermelha',
    description: 'Pressão de óleo do motor caiu abaixo do nível mínimo de segurança.',
    actionRequired: 'PARADA IMEDIATA. Desligue o motor imediatamente. Não funcione o veículo até completar o óleo ou rebocar.'
  },
  {
    id: 'wl-multiair-oil',
    symbol: 'oo / Viscosidade',
    name: 'Monitoramento da Viscosidade do Óleo (MultiAir)',
    color: 'Amarelo Âmbar',
    description: 'No frio extremo ou após inatividade prolongada, pisca enquanto verifica viscosidade do óleo para proteger o cabeçote MultiAir.',
    actionRequired: 'Aguarde a luz apagar para dar a partida. Se o carro ficou parado >30 dias, dar partida prolongada de 40 seg conforme pág. B-1.'
  },
  {
    id: 'wl-temp',
    symbol: 'u / Temp',
    name: 'Excessiva Temperatura do Líquido de Arrefecimento',
    color: 'Vermelha',
    description: 'Superaquecimento do motor (temperatura da água > 115°C).',
    actionRequired: 'Pare em local seguro, coloque em ponto morto, desligue o A/C e mantenha o motor em marcha lenta por 2 min. Se não baixar, desligue.'
  },
  {
    id: 'wl-steering',
    symbol: 'g! / Steering',
    name: 'Avaria na Direção Elétrica Dualdrive',
    color: 'Vermelha',
    description: 'Falha no assistente elétrico de direção. O volante ficará mais pesado (direção mecânica mantida).',
    actionRequired: 'Estacione, desligue o veículo por 20 segundos e ligue novamente. Se permanecer, leve à concessionária.'
  },
  {
    id: 'wl-esp',
    symbol: 'ESC / ESP',
    name: 'Avaria no Sistema ESP / Hill Start Assist',
    color: 'Amarelo Âmbar',
    description: 'Indica falha no Controle de Estabilidade Eletrônico ou no assistente de partida em rampa (Hill Holder).',
    actionRequired: 'Dirija com prudência redobrada em curvas e superfícies escorregadias.'
  },
  {
    id: 'wl-cold-fuel',
    symbol: 'K / Cold Fuel',
    name: 'Nível Baixo do Reservatório de Partida a Frio',
    color: 'Amarelo Âmbar',
    description: 'Reservatório de 0,5L de gasolina para partida a frio (veículos Flex) está vazio ou no nível mínimo.',
    actionRequired: 'Abasteça o reservatório sob o capô com gasolina de alta octanagem (Podium ou V-Power Racing).'
  },
  {
    id: 'wl-battery',
    symbol: 'w / Battery',
    name: 'Insuficiente Carga da Bateria / Alternador',
    color: 'Vermelha',
    description: 'Alternador não está gerando carga suficiente para a bateria ou falha de correia.',
    actionRequired: 'Desligue consumidores elétricos (A/C, som, faróis altos) e procure assistência para evitar parada total.'
  }
];

export const INITIAL_HISTORY: MaintenanceRecord[] = [
  {
    id: 'rec-1',
    planItemId: 'm-spark-plugs',
    title: 'Revisão de 45.000 KM + Troca de Velas NGK Iridium',
    category: 'Motor & Ignição',
    date: '2025-11-10',
    km: 45100,
    workshopName: 'Oficina Especializada Fiat / Mopar Service',
    mechanicName: 'Mecânico Rogério',
    partsCost: 320.00,
    laborCost: 180.00,
    totalCost: 500.00,
    partsUsed: [
      { name: 'Jogo Velas NGK Iridium IKR9F8', partCode: '55210685', brand: 'NGK', quantity: 4, unitPrice: 60.00 },
      { name: 'Filtro de Ar Tecfil ARL1038', partCode: '51833230', brand: 'Tecfil', quantity: 1, unitPrice: 80.00 }
    ],
    warrantyMonths: 6,
    warrantyExpirationDate: '2026-05-10',
    notes: 'Velas substituídas no prazo recomendado. Descarbonização da TBI efetuada.',
    hasInvoice: true
  },
  {
    id: 'rec-2',
    planItemId: 'm-oil-filter',
    title: 'Troca de Óleo Selènia 5W30 K Pure Energy + Filtros',
    category: 'Lubrificação & Óleo',
    date: '2026-02-18',
    km: 48500,
    workshopName: 'Auto Centro Fiat',
    mechanicName: 'Carlos Silva',
    partsCost: 310.00,
    laborCost: 70.00,
    totalCost: 380.00,
    partsUsed: [
      { name: 'Óleo Selènia 5W30 K Pure Energy', brand: 'Petronas', quantity: 4, unitPrice: 62.00 },
      { name: 'Filtro de Óleo Refil', partCode: '50000000', brand: 'Tecfil', quantity: 1, unitPrice: 38.00 },
      { name: 'Filtro de Cabine Ar-Condicionado', partCode: '51854817', brand: 'Tecfil', quantity: 1, unitPrice: 24.00 }
    ],
    warrantyMonths: 3,
    warrantyExpirationDate: '2026-05-18',
    notes: 'Verificado nível do radiador (OK) e fluido de freio (OK).',
    hasInvoice: true
  }
];

export const INITIAL_FUEL_LOGS: FuelLog[] = [
  {
    id: 'fuel-1',
    date: '2026-07-28',
    km: 53800,
    fuelType: 'Gasolina Premium/Podium',
    liters: 35.2,
    pricePerLiter: 7.19,
    totalCost: 253.08,
    isFullTank: true,
    stationName: 'Posto Shell V-Power',
    calculatedKmL: 12.8
  },
  {
    id: 'fuel-2',
    date: '2026-08-05',
    km: 54230,
    fuelType: 'Gasolina Aditivada',
    liters: 34.0,
    pricePerLiter: 6.29,
    totalCost: 213.86,
    isFullTank: true,
    stationName: 'Posto Ipiranga',
    calculatedKmL: 12.6
  }
];

export const INITIAL_DOCUMENTS: VehicleDocument[] = [
  {
    id: 'doc-1',
    title: 'IPVA 2026 - Cota Única / Integral',
    category: 'IPVA',
    dueDate: '2026-03-15',
    amount: 1120.00,
    status: 'Pago',
    notes: 'Pago com desconto de 3% no Santander.'
  },
  {
    id: 'doc-2',
    title: 'Licenciamento Anual Detran 2026',
    category: 'Licenciamento',
    dueDate: '2026-09-30',
    amount: 168.00,
    status: 'A Vencer',
    notes: 'Placa final 3. Vencimento no fim de setembro.'
  },
  {
    id: 'doc-3',
    title: 'Seguro Automotivo Porto Seguro Fiat 500',
    category: 'Seguro',
    dueDate: '2026-11-20',
    amount: 2150.00,
    status: 'Pago',
    notes: 'Apólice #99834102. Cobertura 100% FIPE + Guincho 500km.'
  }
];
