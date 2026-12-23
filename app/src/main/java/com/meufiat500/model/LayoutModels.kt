package com.meufiat500.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.text.Normalizer
import java.text.NumberFormat
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import java.util.UUID

enum class EntryKind(val label: String) {
    SERVICO("Serviço"),
    PECA("Peça"),
    ABASTECIMENTO("Abastecimento"),
    DESPESA("Despesa"),
    DOCUMENTO("Documento"),
    GARANTIA("Garantia"),
    OFICINA("Oficina"),
    POSTO("Posto"),
    LEMBRETE("Lembrete");

    companion object {
        fun fromLabel(label: String): EntryKind =
            entries.firstOrNull { it.label.equals(label, ignoreCase = true) } ?: SERVICO
    }
}

@Entity(tableName = "log_entry")
data class LogEntry(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val kind: String,
    val name: String,
    val cost: Double,
    val date: String, // YYYY-MM-DD
    val odo: Int? = null,
    val liters: Double? = null,
    val note: String? = null
) {
    val entryKind: EntryKind get() = EntryKind.fromLabel(kind)
}

data class ReviewSchedule(
    val km: Int,
    val title: String,
    val items: List<String>
)

data class OverdueReminder(
    val index: Int,
    val name: String,
    val category: String,
    val dueKm: Int
)

data class SmartReminder(
    val iconKey: String,
    val title: String,
    val detail: String,
    val status: String,
    val isAmber: Boolean
)

data class ManualEntry(
    val code: String,
    val name: String,
    val detail: String
)

data class CatalogPart(
    val name: String,
    val category: String,
    val code: String,
    val equivalent: String,
    val price: Double,
    val life: String
)

data class VehicleDisplayInfo(
    val title: String = "Cult 1.4 8V Flex Dualogic",
    val year: String = "2013/2014",
    val color: String = "Vermelho Rosso Passione",
    val plate: String = "FT-50013",
    val photoUrl: String = "",
    val tech: String = "Motor 1.4 8V Flex • Câmbio Dualogic"
)

object FiatLayoutData {
    val reviews: List<ReviewSchedule> = listOf(
        ReviewSchedule(
            km = 30000,
            title = "Revisão Fiat 30.000 KM",
            items = listOf(
                "Troca de Óleo + Filtro",
                "Filtro de Ar e Cabine",
                "Verificação de Freios"
            )
        ),
        ReviewSchedule(
            km = 45000,
            title = "Revisão de 45.000 KM",
            items = listOf(
                "Troca de Óleo + Filtro",
                "Verificação da Suspensão",
                "Inspeção dos Pneus"
            )
        ),
        ReviewSchedule(
            km = 60000,
            title = "Revisão Fiat 60.000 KM",
            items = listOf(
                "Substituição da Correia Dentada e Correia dos Auxiliares",
                "Troca do Jogo de Velas de Ignição",
                "Troca de Óleo + Filtro de Ar e Cabine",
                "Verificação do Sistema de Arrefecimento",
                "Troca do Fluido de Freio"
            )
        ),
        ReviewSchedule(
            km = 90000,
            title = "Revisão Fiat 90.000 KM",
            items = listOf(
                "Troca da Correia Dentada",
                "Substituição das Pastilhas de Freio",
                "Troca do Filtro de Combustível",
                "Revisão do Sistema de Arrefecimento"
            )
        )
    )

    val overdueItems: List<OverdueReminder> = listOf(
        OverdueReminder(0, "Manutenção do Reservatório de Partida a Frio (Flex)", "Lubrificação & Óleo", 50000),
        OverdueReminder(1, "Troca do Filtro de Ar", "Filtros", 45000),
        OverdueReminder(2, "Inspeção da Correia de Acessórios", "Motor", 45000),
        OverdueReminder(3, "Verificação das Velas", "Ignição", 45000),
        OverdueReminder(4, "Inspeção da Suspensão", "Suspensão", 40000),
        OverdueReminder(5, "Rodízio e Balanceamento", "Pneus", 40000),
        OverdueReminder(6, "Verificação do Fluido de Freio", "Freios", 30000),
        OverdueReminder(7, "Troca do Filtro de Cabine", "Filtros", 30000),
        OverdueReminder(8, "Inspeção do Escapamento", "Motor", 20000),
        OverdueReminder(9, "Substituição das Pastilhas de Freio", "Freios", 6400),
        OverdueReminder(10, "Verificação da Bateria e do Alternador", "Elétrica", 5300)
    )

    val smartReminders: List<SmartReminder> = listOf(
        SmartReminder("gauge", "Pressão dos Pneus", "Média: 32 D / 29 T psi • Estepe: 40 psi", "OK", isAmber = false),
        SmartReminder("fuel", "Partida a Frio (Flex)", "Gasolina Podium / V-Power", "Trocar a cada 3m", isAmber = true),
        SmartReminder("temp", "Arrefecimento Paraflu", "50% CoolantUP Vermelho", "Nível Normal", isAmber = false)
    )

    val manualTabs: List<String> = listOf("Fusíveis", "Luzes-Espia", "Fluidos", "Pneus")

    val manual: Map<String, List<ManualEntry>> = mapOf(
        "Fusíveis" to listOf(
            ManualEntry("F01", "Alimentação da central elétrica", "Caixa do compartimento do motor"),
            ManualEntry("F12", "Farol baixo direito", "Caixa do painel • confirme o diagrama da versão"),
            ManualEntry("F13", "Farol baixo esquerdo", "Caixa do painel • confirme o diagrama da versão")
        ),
        "Luzes-Espia" to listOf(
            ManualEntry("ÓLEO", "Pressão do óleo do motor", "Se permanecer acesa com o motor ligado, pare em local seguro e consulte o manual oficial."),
            ManualEntry("ABS", "Sistema antibloqueio", "Indica uma anomalia no ABS. Procure assistência."),
            ManualEntry("BATT", "Sistema de carga", "Pode indicar falha na carga da bateria. Procure assistência.")
        ),
        "Fluidos" to listOf(
            ManualEntry("MOTOR", "Óleo do motor", "Confirme viscosidade e especificação no manual da sua versão."),
            ManualEntry("FREIO", "Fluido de freio", "Verifique a especificação no reservatório e no manual."),
            ManualEntry("RAD", "Líquido de arrefecimento", "Confira o nível com o motor frio e use o fluido prescrito.")
        ),
        "Pneus" to listOf(
            ManualEntry("D / T", "Pressão a frio", "Confira a pressão para a medida e carga na etiqueta do veículo."),
            ManualEntry("ESTEPE", "Pneu reserva", "Confira periodicamente o estado e a pressão indicada para o estepe.")
        )
    )

    val catalog: List<CatalogPart> = listOf(
        CatalogPart("Filtro de óleo do motor", "Filtros", "Consulte pelo chassi", "Mopar / Mann-Filter", 59.9, "Conforme revisão"),
        CatalogPart("Filtro de ar do motor", "Filtros", "Consulte pelo chassi", "Mopar / Mahle", 74.9, "Conforme revisão"),
        CatalogPart("Pastilhas de freio dianteiras", "Freios", "Consulte pelo chassi", "Mopar / Bosch", 189.9, "Conforme desgaste"),
        CatalogPart("Jogo de velas de ignição", "Ignição", "Consulte pelo chassi", "Mopar / NGK", 129.9, "Conforme revisão")
    )

    val partCategories: List<String> = listOf("Todas", "Filtros", "Freios", "Ignição")

    fun defaultEntries(): List<LogEntry> = listOf(
        LogEntry(id = "1", kind = EntryKind.ABASTECIMENTO.label, name = "Gasolina aditivada", cost = 246.94, date = FormatPtBr.dateOffsetIso(-3), odo = 54230, liters = 38.0),
        LogEntry(id = "2", kind = EntryKind.SERVICO.label, name = "Troca de óleo e filtros", cost = 350.0, date = FormatPtBr.dateOffsetIso(-12), odo = 53000),
        LogEntry(id = "3", kind = EntryKind.ABASTECIMENTO.label, name = "Gasolina comum", cost = 220.0, date = FormatPtBr.dateOffsetIso(-20), odo = 53770, liters = 35.0),
        LogEntry(id = "4", kind = EntryKind.PECA.label, name = "Pastilhas e discos de freio", cost = 530.0, date = FormatPtBr.dateOffsetIso(-30)),
        LogEntry(id = "5", kind = EntryKind.DESPESA.label, name = "Seguro anual", cost = 2350.0, date = FormatPtBr.dateOffsetIso(-57)),
        LogEntry(id = "6", kind = EntryKind.DOCUMENTO.label, name = "IPVA e licenciamento", cost = 920.0, date = FormatPtBr.dateOffsetIso(-69))
    )

    val defaultDoneReviews: Map<Int, Set<Int>> = mapOf(
        30000 to setOf(0, 1, 2),
        45000 to setOf(0, 1, 2)
    )
}

object FormatPtBr {
    private val ptBrLocale = Locale.forLanguageTag("pt-BR")

    fun number(value: Int): String =
        NumberFormat.getNumberInstance(ptBrLocale).format(value)

    fun number(value: Double, maxFractionDigits: Int = 2): String {
        val fmt = NumberFormat.getNumberInstance(ptBrLocale)
        fmt.maximumFractionDigits = maxFractionDigits
        return fmt.format(value)
    }

    fun brl(value: Double): String =
        NumberFormat.getCurrencyInstance(ptBrLocale).format(value)

    fun dateOffsetIso(days: Int): String {
        val cal = Calendar.getInstance()
        cal.add(Calendar.DAY_OF_YEAR, days)
        return SimpleDateFormat("yyyy-MM-dd", Locale.US).format(cal.time)
    }

    fun formatDate(isoDate: String): String {
        val parts = isoDate.split("-")
        return if (parts.size == 3) "${parts[2]}/${parts[1]}/${parts[0]}" else isoDate
    }

    fun normalizeForSearch(value: String): String {
        val lower = value.lowercase(ptBrLocale)
        return Normalizer.normalize(lower, Normalizer.Form.NFD)
            .replace(Regex("\\p{InCombiningDiacriticalMarks}+"), "")
    }
}
