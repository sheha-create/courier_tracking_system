package com.courier.controller;

import com.courier.dto.CourierRequest;
import com.courier.dto.CourierStatusUpdateRequest;
import com.courier.model.Courier;
import com.courier.model.CourierStatus;
import com.courier.model.TrackingHistory;
import com.courier.service.CourierService;
import com.courier.service.TrackingHistoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courier")
@Tag(name = "Courier", description = "Courier shipment management and tracking APIs")
public class CourierController {

    private final CourierService courierService;
    private final TrackingHistoryService trackingHistoryService;

    public CourierController(CourierService courierService, TrackingHistoryService trackingHistoryService) {
        this.courierService = courierService;
        this.trackingHistoryService = trackingHistoryService;
    }

    @PostMapping
    @Operation(summary = "Create a new courier shipment")
    public ResponseEntity<Courier> createCourier(
            @Valid @RequestBody CourierRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(courierService.createCourier(request, authentication.getName()));
    }

    @GetMapping("/track/{trackingId}")
    @Operation(summary = "Track a shipment by tracking ID (public)")
    public ResponseEntity<Map<String, Object>> trackShipment(@PathVariable String trackingId) {
        Courier courier = courierService.getByTrackingId(trackingId);
        List<TrackingHistory> history = trackingHistoryService.getHistoryByTrackingId(trackingId);
        return ResponseEntity.ok(Map.of(
                "courier", courier,
                "history", history
        ));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get courier by ID")
    public ResponseEntity<Courier> getById(@PathVariable String id) {
        return ResponseEntity.ok(courierService.getById(id));
    }

    @GetMapping
    @Operation(summary = "Get all couriers (Admin)")
    public ResponseEntity<List<Courier>> getAllCouriers() {
        return ResponseEntity.ok(courierService.getAllCouriers());
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Get couriers by status")
    public ResponseEntity<List<Courier>> getByStatus(@PathVariable CourierStatus status) {
        return ResponseEntity.ok(courierService.getCouriersByStatus(status));
    }

    @GetMapping("/agent/{agentId}")
    @Operation(summary = "Get couriers assigned to a specific agent")
    public ResponseEntity<List<Courier>> getByAgent(@PathVariable String agentId) {
        return ResponseEntity.ok(courierService.getCouriersByAgent(agentId));
    }

    @PutMapping("/status")
    @Operation(summary = "Update courier status")
    public ResponseEntity<Courier> updateStatus(@Valid @RequestBody CourierStatusUpdateRequest request) {
        return ResponseEntity.ok(courierService.updateStatus(request));
    }

    @PutMapping("/{trackingId}/assign/{agentId}")
    @Operation(summary = "Assign a courier to an agent")
    public ResponseEntity<Courier> assignAgent(
            @PathVariable String trackingId,
            @PathVariable String agentId) {
        return ResponseEntity.ok(courierService.assignAgent(trackingId, agentId));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a courier shipment (Admin)")
    public ResponseEntity<Map<String, String>> deleteCourier(@PathVariable String id) {
        courierService.deleteCourier(id);
        return ResponseEntity.ok(Map.of("message", "Courier deleted successfully"));
    }
}
