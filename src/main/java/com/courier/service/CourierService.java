package com.courier.service;

import com.courier.dto.CourierRequest;
import com.courier.dto.CourierStatusUpdateRequest;
import com.courier.exception.BadRequestException;
import com.courier.exception.ResourceNotFoundException;
import com.courier.model.Courier;
import com.courier.model.CourierStatus;
import com.courier.model.TrackingHistory;
import com.courier.repository.CourierRepository;
import com.courier.repository.TrackingHistoryRepository;
import com.courier.util.TrackingIdGenerator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CourierService {

    private static final Logger log = LoggerFactory.getLogger(CourierService.class);

    private final CourierRepository courierRepository;
    private final TrackingHistoryRepository trackingHistoryRepository;
    private final TrackingIdGenerator trackingIdGenerator;

    public CourierService(CourierRepository courierRepository, 
                          TrackingHistoryRepository trackingHistoryRepository, 
                          TrackingIdGenerator trackingIdGenerator) {
        this.courierRepository = courierRepository;
        this.trackingHistoryRepository = trackingHistoryRepository;
        this.trackingIdGenerator = trackingIdGenerator;
    }

    public Courier createCourier(CourierRequest request, String createdByEmail) {
        String trackingId = trackingIdGenerator.generate();

        // Ensure uniqueness
        while (courierRepository.existsByTrackingId(trackingId)) {
            trackingId = trackingIdGenerator.generate();
        }

        Courier courier = new Courier();
        courier.setTrackingId(trackingId);
        courier.setSenderName(request.getSenderName());
        courier.setSenderEmail(request.getSenderEmail());
        courier.setSenderPhone(request.getSenderPhone());
        courier.setReceiverName(request.getReceiverName());
        courier.setReceiverEmail(request.getReceiverEmail());
        courier.setReceiverPhone(request.getReceiverPhone());
        courier.setPickupAddress(request.getPickupAddress());
        courier.setDeliveryAddress(request.getDeliveryAddress());
        courier.setPickupCity(request.getPickupCity());
        courier.setDeliveryCity(request.getDeliveryCity());
        courier.setWeightKg(request.getWeightKg());
        courier.setPackageType(request.getPackageType());
        courier.setCharges(request.getCharges());
        courier.setStatus(CourierStatus.BOOKED);
        courier.setEstimatedDelivery(LocalDateTime.now().plusDays(3));
        courier.setCreatedBy(createdByEmail);
        courier.setCurrentLocation(request.getPickupCity());

        Courier saved = courierRepository.save(courier);

        // Add initial tracking history
        TrackingHistory history = new TrackingHistory(
                trackingId,
                request.getPickupCity(),
                CourierStatus.BOOKED,
                "Shipment booked successfully. Awaiting pickup."
        );
        trackingHistoryRepository.save(history);

        log.info("Courier created: {} by {}", trackingId, createdByEmail);
        return saved;
    }

    public Courier getByTrackingId(String trackingId) {
        return courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new ResourceNotFoundException("Courier", "trackingId", trackingId));
    }

    public Courier getById(String id) {
        return courierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Courier", "id", id));
    }

    public List<Courier> getAllCouriers() {
        return courierRepository.findAll();
    }

    public List<Courier> getCouriersByStatus(CourierStatus status) {
        return courierRepository.findByStatus(status);
    }

    public List<Courier> getCouriersByAgent(String agentId) {
        return courierRepository.findByAssignedAgent(agentId);
    }

    public Courier updateStatus(CourierStatusUpdateRequest request) {
        Courier courier = courierRepository.findByTrackingId(request.getTrackingId())
                .orElseThrow(() -> new ResourceNotFoundException("Courier", "trackingId", request.getTrackingId()));

        if (courier.getStatus() == CourierStatus.DELIVERED) {
            throw new BadRequestException("Cannot update a delivered shipment");
        }

        courier.setStatus(request.getStatus());
        if (request.getLocation() != null) {
            courier.setCurrentLocation(request.getLocation());
        }
        if (request.getStatus() == CourierStatus.DELIVERED) {
            courier.setActualDelivery(LocalDateTime.now());
        }

        Courier updated = courierRepository.save(courier);

        // Add tracking history entry
        String desc = request.getDescription() != null ? request.getDescription() : "Status updated to " + request.getStatus().name();
        TrackingHistory history = new TrackingHistory(
                request.getTrackingId(),
                request.getLocation() != null ? request.getLocation() : courier.getCurrentLocation(),
                request.getStatus(),
                desc
        );
        trackingHistoryRepository.save(history);

        log.info("Courier {} status updated to {}", request.getTrackingId(), request.getStatus());
        return updated;
    }

    public Courier assignAgent(String trackingId, String agentId) {
        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new ResourceNotFoundException("Courier", "trackingId", trackingId));
        courier.setAssignedAgent(agentId);
        return courierRepository.save(courier);
    }

    public void deleteCourier(String id) {
        Courier courier = courierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Courier", "id", id));
        trackingHistoryRepository.deleteByTrackingId(courier.getTrackingId());
        courierRepository.delete(courier);
        log.info("Courier {} deleted", id);
    }
}
