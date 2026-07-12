package com.courier.controller;

import com.courier.ai.GroqAIService;
import com.courier.dto.AIChatRequest;
import com.courier.dto.AIEtaRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@Tag(name = "AI", description = "AI-powered ETA prediction and customer chat support")
public class AIController {

    private final GroqAIService groqAIService;

    public AIController(GroqAIService groqAIService) {
        this.groqAIService = groqAIService;
    }

    @PostMapping("/predictETA")
    @Operation(summary = "Predict estimated delivery time using AI")
    public ResponseEntity<Map<String, Object>> predictETA(@RequestBody AIEtaRequest request) {
        return ResponseEntity.ok(groqAIService.predictETA(request));
    }

    @PostMapping("/chat")
    @Operation(summary = "AI customer support chat")
    public ResponseEntity<Map<String, Object>> chat(@RequestBody AIChatRequest request) {
        return ResponseEntity.ok(groqAIService.chat(request));
    }
}
