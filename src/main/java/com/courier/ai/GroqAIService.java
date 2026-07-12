package com.courier.ai;

import com.courier.dto.AIChatRequest;
import com.courier.dto.AIEtaRequest;
import com.courier.model.Courier;
import com.courier.repository.CourierRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class GroqAIService {

    private static final Logger log = LoggerFactory.getLogger(GroqAIService.class);

    @Value("${groq.api.url}")
    private String groqApiUrl;

    @Value("${groq.api.key}")
    private String groqApiKey;

    @Value("${groq.api.model}")
    private String groqModel;

    private final CourierRepository courierRepository;
    private final ObjectMapper objectMapper;

    public GroqAIService(CourierRepository courierRepository, ObjectMapper objectMapper) {
        this.courierRepository = courierRepository;
        this.objectMapper = objectMapper;
    }

    /**
     * Predict estimated delivery time using Groq LLM.
     */
    public Map<String, Object> predictETA(AIEtaRequest request) {
        if (isGroqKeyMissing()) {
            return fallbackEtaPrediction(request);
        }

        String prompt = buildEtaPrompt(request);
        String response = callGroqAPI(prompt);

        Map<String, Object> result = new HashMap<>();
        result.put("prediction", response);
        result.put("distanceKm", request.getDistanceKm());
        result.put("route", request.getPickupCity() + " → " + request.getDeliveryCity());
        result.put("confidence", "HIGH");
        return result;
    }

    /**
     * AI customer chat support using Groq LLM with optional courier context.
     */
    public Map<String, Object> chat(AIChatRequest request) {
        if (isGroqKeyMissing()) {
            return fallbackChatResponse(request.getMessage());
        }

        String courierContext = "";
        if (request.getTrackingId() != null && !request.getTrackingId().isBlank()) {
            Optional<Courier> courierOpt = courierRepository.findByTrackingId(request.getTrackingId());
            if (courierOpt.isPresent()) {
                Courier c = courierOpt.get();
                courierContext = String.format(
                        "\n\nCourier Context:\n- Tracking ID: %s\n- Status: %s\n- From: %s\n- To: %s\n- ETA: %s\n- Current Location: %s",
                        c.getTrackingId(), c.getStatus(), c.getPickupCity(), c.getDeliveryCity(),
                        c.getEstimatedDelivery() != null ? c.getEstimatedDelivery().toString() : "Calculating...",
                        c.getCurrentLocation() != null ? c.getCurrentLocation() : "Unknown"
                );
            }
        }

        String systemPrompt = "You are a helpful AI customer support agent for a courier tracking system called CourierTrack. " +
                "Be concise, friendly, and professional. Answer questions about tracking, delivery status, ETA, and courier services." +
                courierContext;

        String response = callGroqAPI(systemPrompt, request.getMessage());

        Map<String, Object> result = new HashMap<>();
        result.put("reply", response);
        result.put("trackingId", request.getTrackingId());
        result.put("timestamp", new Date().toString());
        return result;
    }

    private String buildEtaPrompt(AIEtaRequest request) {
        return String.format(
                "You are a courier logistics AI. Predict the delivery time for a shipment with these details:\n" +
                "- Distance: %.1f km\n- Route: %s to %s\n- Agent Workload: %d active deliveries\n\n" +
                "Provide a concise ETA prediction in the format: 'Expected delivery: [day], [time range]'. " +
                "Also mention any factors affecting the delivery.",
                request.getDistanceKm(), request.getPickupCity(), request.getDeliveryCity(), request.getAgentWorkload()
        );
    }

    private String callGroqAPI(String userMessage) {
        return callGroqAPI("You are a helpful courier logistics assistant.", userMessage);
    }

    private String callGroqAPI(String systemMessage, String userMessage) {
        try {
            RestTemplate restTemplate = new RestTemplate();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(groqApiKey);

            Map<String, Object> body = new HashMap<>();
            body.put("model", groqModel);
            body.put("max_tokens", 512);
            body.put("temperature", 0.7);

            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", systemMessage));
            messages.add(Map.of("role", "user", "content", userMessage));
            body.put("messages", messages);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

            log.debug("Calling Groq API with model: {}", groqModel);
            ResponseEntity<String> response = restTemplate.postForEntity(groqApiUrl, entity, String.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                JsonNode root = objectMapper.readTree(response.getBody());
                String content = root.path("choices").get(0).path("message").path("content").asText();
                log.debug("Groq API responded successfully.");
                return content;
            } else {
                log.warn("Groq API returned non-OK status: {}", response.getStatusCode());
            }
        } catch (org.springframework.web.client.HttpClientErrorException e) {
            log.error("Groq API HTTP client error [{}]: {}", e.getStatusCode(), e.getResponseBodyAsString());
            if (e.getStatusCode().value() == 401) {
                return "AI service authentication failed. Please check your Groq API key.";
            } else if (e.getStatusCode().value() == 429) {
                return "AI service is currently rate-limited. Please try again in a moment.";
            } else if (e.getStatusCode().value() == 400) {
                return "AI service configuration error. Please contact system support.";
            }
        } catch (org.springframework.web.client.HttpServerErrorException e) {
            log.error("Groq API server error [{}]: {}", e.getStatusCode(), e.getResponseBodyAsString());
        } catch (Exception e) {
            log.error("Groq API call failed: {}", e.getMessage());
        }
        return "I'm having trouble connecting to the AI service right now. Please try again shortly.";
    }

    private boolean isGroqKeyMissing() {
        return groqApiKey == null || groqApiKey.isBlank() ||
               groqApiKey.equals("YOUR_GROQ_API_KEY_HERE");
    }

    private Map<String, Object> fallbackEtaPrediction(AIEtaRequest request) {
        Map<String, Object> result = new HashMap<>();
        double estHours = request.getDistanceKm() / 60.0 + request.getAgentWorkload() * 0.5;
        String eta = estHours < 24 ? "Today in " + (int) estHours + " hours" : "Tomorrow";
        result.put("prediction", "Expected delivery: " + eta + ". (AI service offline — using formula-based estimate)");
        result.put("distanceKm", request.getDistanceKm());
        result.put("route", request.getPickupCity() + " → " + request.getDeliveryCity());
        result.put("confidence", "MEDIUM");
        return result;
    }

    private Map<String, Object> fallbackChatResponse(String message) {
        Map<String, Object> result = new HashMap<>();
        String lower = message.toLowerCase();
        String reply;
        if (lower.contains("track") || lower.contains("where")) {
            reply = "Please use our tracking page and enter your tracking ID (starts with CTS-) to see real-time status.";
        } else if (lower.contains("delay") || lower.contains("late")) {
            reply = "We apologize for any delays. Delivery times can be affected by weather and traffic. Your agent will update the status shortly.";
        } else if (lower.contains("otp") || lower.contains("deliver")) {
            reply = "For delivery confirmation, your agent will request a 6-digit OTP. Check your registered email for the OTP.";
        } else {
            reply = "Thank you for contacting CourierTrack support! For immediate assistance, please provide your tracking ID.";
        }
        result.put("reply", reply);
        result.put("note", "AI service is offline. Configure GROQ_API_KEY for full AI support.");
        return result;
    }
}
