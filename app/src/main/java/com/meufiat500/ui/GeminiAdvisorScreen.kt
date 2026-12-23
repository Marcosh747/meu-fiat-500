package com.meufiat500.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.meufiat500.util.GeminiHelper
import kotlinx.coroutines.launch

@Composable
fun GeminiAdvisorScreen(apiKey: String) {
    var query by remember { mutableStateOf("") }
    var response by remember { mutableStateOf("") }
    var isLoading by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val gemini = remember { GeminiHelper(apiKey) }

    Column(modifier = Modifier.padding(16.dp).fillMaxSize()) {
        Text("Consultor Especialista Fiat 500", style = MaterialTheme.typography.headlineSmall)
        Spacer(modifier = Modifier.height(16.dp))

        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            label = { Text("Descreva o problema ou dúvida") },
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(modifier = Modifier.height(16.dp))

        Button(
            onClick = {
                scope.launch {
                    isLoading = true
                    response = gemini.getMaintenanceAdvice(query) ?: "Erro ao obter resposta."
                    isLoading = false
                }
            },
            modifier = Modifier.fillMaxWidth(),
            enabled = query.isNotBlank() && !isLoading
        ) {
            if (isLoading) CircularProgressIndicator(modifier = Modifier.size(20.dp), color = MaterialTheme.colorScheme.onPrimary)
            else Text("Perguntar ao Gemini")
        }

        Spacer(modifier = Modifier.height(24.dp))

        if (response.isNotBlank()) {
            Card(modifier = Modifier.fillMaxWidth()) {
                Text(
                    text = response,
                    modifier = Modifier.padding(16.dp),
                    style = MaterialTheme.typography.bodyMedium
                )
            }
        }
    }
}
