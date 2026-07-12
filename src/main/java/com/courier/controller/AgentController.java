package com.courier.controller;

import com.courier.model.Agent;
import com.courier.service.AgentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/agents")
@Tag(name = "Agents", description = "Delivery agent management APIs")
public class AgentController {

    private final AgentService agentService;

    public AgentController(AgentService agentService) {
        this.agentService = agentService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new delivery agent (Admin only)")
    public ResponseEntity<Agent> createAgent(@RequestBody Agent agent) {
        return ResponseEntity.status(HttpStatus.CREATED).body(agentService.createAgent(agent));
    }

    @GetMapping
    @Operation(summary = "Get all agents")
    public ResponseEntity<List<Agent>> getAllAgents() {
        return ResponseEntity.ok(agentService.getAllAgents());
    }

    @GetMapping("/available")
    @Operation(summary = "Get all available agents")
    public ResponseEntity<List<Agent>> getAvailableAgents() {
        return ResponseEntity.ok(agentService.getAvailableAgents());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get agent by ID")
    public ResponseEntity<Agent> getById(@PathVariable String id) {
        return ResponseEntity.ok(agentService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update agent details (Admin only)")
    public ResponseEntity<Agent> updateAgent(@PathVariable String id, @RequestBody Agent agent) {
        return ResponseEntity.ok(agentService.updateAgent(id, agent));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete an agent (Admin only)")
    public ResponseEntity<Map<String, String>> deleteAgent(@PathVariable String id) {
        agentService.deleteAgent(id);
        return ResponseEntity.ok(Map.of("message", "Agent deleted successfully"));
    }

    @PostMapping("/{agentId}/assign/{trackingId}")
    @Operation(summary = "Assign a courier order to an agent")
    public ResponseEntity<Agent> assignOrder(@PathVariable String agentId, @PathVariable String trackingId) {
        return ResponseEntity.ok(agentService.assignOrder(agentId, trackingId));
    }

    @PostMapping("/{agentId}/complete/{trackingId}")
    @Operation(summary = "Mark a delivery as completed for an agent")
    public ResponseEntity<Agent> completeDelivery(@PathVariable String agentId, @PathVariable String trackingId) {
        return ResponseEntity.ok(agentService.completeDelivery(agentId, trackingId));
    }
}
