package com.meufiat500.data

import com.meufiat500.model.*

data class MaintenancePlanItem(
    val id: String,
    val title: String,
    val category: MaintenanceCategory,
    val description: String,
    val intervalKm: Int,
    val intervalMonths: Int,
    val severeIntervalKm: Int? = null,
    val fiatPartCode: String? = null,
    val recommendedBrands: List<String> = emptyList(),
    val recommendedSpecs: String? = null,
    val avgCost: Double,
    val priority: String,
    val manualReference: String? = null,
    val notes: String? = null
)

val OFFICIAL_MAINTENANCE_PLAN = listOf(
    MaintenancePlanItem(
        id = "m-oil-filter",
        title = "Troca de Óleo do Motor e Filtro de Óleo",
        category = MaintenanceCategory.LUBRICATION,
        description = "Substituição do óleo lubrificante do cárter e do elemento filtrante. Lubrificação crítica para preservação do sistema MultiAir (1.4 16V) e cabeçote 8V.",
        intervalKm = 15000,
        intervalMonths = 12,
        severeIntervalKm = 7500,
        fiatPartCode = "46796687 (8V) / 50000000 (16V)",
        recommendedBrands = listOf("PETRONAS SELÈNIA", "Mopar"),
        recommendedSpecs = "1.4 16V: SELÈNIA K PURE ENERGY 5W30 Sintético (API SL/ACEA A1/B1). 1.4 8V: SELÈNIA PERFORMER 15W40 Base Sintética.",
        avgCost = 280.0,
        priority = "Alta",
        manualReference = "Manual pág. D-4, D-5 e E-14",
        notes = "EM USO SEVERO (trânsito urbano anda-e-para, trajetos curtos <8km): trocar a cada 7.500 km ou 6 meses. NUNCA adicione aditivos suplementares."
    ),
    MaintenancePlanItem(
        id = "m-air-filter",
        title = "Troca do Filtro de Ar do Motor",
        category = MaintenanceCategory.FILTERS,
        description = "Substituição do elemento filtrante de ar de admissão do motor para garantir mistura ar-combustível correta.",
        intervalKm = 15000,
        intervalMonths = 12,
        severeIntervalKm = 7500,
        fiatPartCode = "51833230",
        recommendedBrands = listOf("Tecfil", "Mann-Filter", "Fram", "Mopar"),
        recommendedSpecs = "Elemento filtrante de papel sanfonado específico para caixa de ar Fiat 500 1.4.",
        avgCost = 65.0,
        priority = "Média",
        manualReference = "Manual pág. D-3 e D-13",
        notes = "Inspecione visualmente a cada 500 km em estradas de poeira ou areia."
    ),
    MaintenancePlanItem(
        id = "m-cabin-filter",
        title = "Troca do Filtro Antipólen (Cabine/Ar-condicionado)",
        category = MaintenanceCategory.FILTERS,
        description = "Substituição do filtro de cabine e carvão ativado para purificação do ar condicionado e eliminação de odores e poeira.",
        intervalKm = 15000,
        intervalMonths = 12,
        severeIntervalKm = 7500,
        fiatPartCode = "51854817",
        recommendedBrands = listOf("Mann-Filter", "Tecfil", "Bosch", "Mopar"),
        recommendedSpecs = "Filtro com camada de carvão ativado contra alérgenos.",
        avgCost = 75.0,
        priority = "Média",
        manualReference = "Manual pág. D-3 e D-13",
        notes = "Ajuda a prevenir o mau cheiro do sistema de climatização."
    ),
    MaintenancePlanItem(
        id = "m-spark-plugs",
        title = "Troca das Velas de Ignição e Checagem dos Cabos",
        category = MaintenanceCategory.ENGINE_IGNITION,
        description = "Substituição do jogo de velas de ignição e verificação visual do estado dos cabos e bobinas.",
        intervalKm = 30000,
        intervalMonths = 24,
        fiatPartCode = "55210685 (NGK ZKR7A-10 / IKR9F8)",
        recommendedBrands = listOf("NGK", "Bosch", "Mopar"),
        recommendedSpecs = "1.4 8V: NGK ZKR7A-10. 1.4 16V MultiAir: NGK IKR9F8 (Iridium).",
        avgCost = 220.0,
        priority = "Alta",
        manualReference = "Manual pág. D-3 e D-22",
        notes = "A limpeza e o grau térmico exato das velas são decisivos para a eficiência do motor e contenção de emissões."
    ),
    MaintenancePlanItem(
        id = "m-brake-fluid",
        title = "Substituição do Fluido de Freios",
        category = MaintenanceCategory.BRAKES,
        description = "Troca completa do fluido de freios hidráulico. O fluido é higroscópico (absorve umidade) e perde ponto de ebulição.",
        intervalKm = 45000,
        intervalMonths = 24,
        fiatPartCode = "TUTELA TOP 3/S",
        recommendedBrands = listOf("PETRONAS TUTELA", "Varga", "Bosch"),
        recommendedSpecs = "Fluido Sintético Classe DOT 3 / DOT 4 SAE J 1703 (0,55 Litros).",
        avgCost = 120.0,
        priority = "Alta",
        manualReference = "Manual pág. D-3, D-11 e E-14",
        notes = "MANDATÓRIO a cada 24 meses independentemente da quilometragem percorrida."
    ),
    MaintenancePlanItem(
        id = "m-timing-belt",
        title = "Troca da Correia Dentada e Rolamento Tensor",
        category = MaintenanceCategory.ENGINE_IGNITION,
        description = "Substituição da correia dentada de distribuição do motor e do rolamento esticador tensor.",
        intervalKm = 60000,
        intervalMonths = 36,
        fiatPartCode = "55223431 / 55223432",
        recommendedBrands = listOf("Dayco", "Gates", "Contitech", "Mopar"),
        recommendedSpecs = "Kit distribuição completo HNBR de alta resistência térmica.",
        avgCost = 580.0,
        priority = "Alta",
        manualReference = "Manual pág. D-3 e D-5",
        notes = "Troca a cada 60.000 km ou no máximo 3 anos. O rompimento da correia causa danos severos no motor."
    )
)
