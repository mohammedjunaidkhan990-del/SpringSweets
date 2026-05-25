package com.project.product.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class GeminiTranslationService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private static final String URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=";

    private final RestTemplate restTemplate = new RestTemplate();

    public String translateText(String text, String targetLang) {
        String fullUrl = URL + apiKey;

        String prompt = "Translate the following to " + targetLang + " and return only the translated text without explanation: " + text;

        Map<String, Object> requestBody = Map.of(
            "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt))))
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(fullUrl, entity, Map.class);
            List<Map> candidates = (List<Map>) response.getBody().get("candidates");
            if (candidates != null && !candidates.isEmpty()) {
                Map candidate = candidates.get(0);
                Map content = (Map) candidate.get("content");
                List<Map> parts = (List<Map>) content.get("parts");
                if (parts != null && !parts.isEmpty()) {
                    String translated = parts.get(0).get("text").toString();
                    if (translated.contains("\n")) {
                        translated = translated.split("\n")[0];
                    }
                    return translated.trim();
                }
            }
            System.err.println("⚠️ Gemini returned no candidates for: " + text);
            return text;
        } catch (Exception e) {
            System.err.println("❌ Translation failed for: " + text + " → " + e.getMessage());
            return text;
        }
    }
}