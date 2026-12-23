package com.meufiat500.util

import com.google.ai.client.generativeai.GenerativeModel
import com.google.ai.client.generativeai.type.content
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow

class GeminiHelper(apiKey: String) {
    private val model = GenerativeModel(
        modelName = "gemini-1.5-flash",
        apiKey = apiKey
    )

    suspend fun getMaintenanceAdvice(problemDescription: String): String? {
        val prompt = "Você é um mecânico especialista em Fiat 500. O usuário relata o seguinte problema: $problemDescription. Dê uma orientação baseada no manual do proprietário e no que pode ser."
        val response = model.generateContent(prompt)
        return response.text
    }
}
