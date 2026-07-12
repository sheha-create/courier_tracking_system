package com.courier.service;

import com.courier.exception.BadRequestException;
import com.courier.exception.ResourceNotFoundException;
import com.courier.model.Courier;
import com.courier.model.CourierStatus;
import com.courier.model.TrackingHistory;
import com.courier.repository.CourierRepository;
import com.courier.repository.TrackingHistoryRepository;
import com.courier.util.OtpGenerator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
public class OtpService {

    private static final Logger log = LoggerFactory.getLogger(OtpService.class);

    private final CourierRepository courierRepository;
    private final TrackingHistoryRepository trackingHistoryRepository;
    private final OtpGenerator otpGenerator;
    private final EmailService emailService;

    public OtpService(CourierRepository courierRepository, 
                      TrackingHistoryRepository trackingHistoryRepository, 
                      OtpGenerator otpGenerator, 
                      EmailService emailService) {
        this.courierRepository = courierRepository;
        this.trackingHistoryRepository = trackingHistoryRepository;
        this.otpGenerator = otpGenerator;
        this.emailService = emailService;
    }

    /**
     * Generate and send OTP for delivery verification.
     */
    public Map<String, String> generateOtp(String trackingId) {
        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new ResourceNotFoundException("Courier", "trackingId", trackingId));

        if (courier.getStatus() == CourierStatus.DELIVERED) {
            throw new BadRequestException("Shipment already delivered");
        }

        String otp = otpGenerator.generate();
        courier.setOtp(otp);
        courier.setOtpVerified(false);
        courierRepository.save(courier);

        // Send OTP via email
        if (courier.getReceiverEmail() != null && !courier.getReceiverEmail().isBlank()) {
            try {
                emailService.sendOtpEmail(
                        courier.getReceiverEmail(),
                        courier.getReceiverName(),
                        otp,
                        trackingId
                );
                log.info("OTP sent to {} for tracking ID {}", courier.getReceiverEmail(), trackingId);
            } catch (Exception e) {
                log.warn("Failed to send OTP email: {}", e.getMessage());
            }
        }

        Map<String, String> response = new HashMap<>();
        response.put("message", "OTP generated and sent to receiver's email");
        response.put("trackingId", trackingId);
        // Only expose OTP in dev/demo mode (remove in production)
        response.put("otp", otp);
        return response;
    }

    /**
     * Verify OTP and mark shipment as DELIVERED.
     */
    public Map<String, Object> verifyOtp(String trackingId, String otp) {
        Courier courier = courierRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new ResourceNotFoundException("Courier", "trackingId", trackingId));

        if (courier.getStatus() == CourierStatus.DELIVERED) {
            throw new BadRequestException("Shipment already marked as delivered");
        }

        if (courier.getOtp() == null || !courier.getOtp().equals(otp)) {
            throw new BadRequestException("Invalid OTP. Please check and try again.");
        }

        courier.setOtpVerified(true);
        courier.setStatus(CourierStatus.DELIVERED);
        courier.setActualDelivery(LocalDateTime.now());
        courier.setOtp(null); // Clear OTP after verification
        courierRepository.save(courier);

        // Record in history
        TrackingHistory history = new TrackingHistory(
                trackingId,
                courier.getDeliveryCity(),
                CourierStatus.DELIVERED,
                "Shipment successfully delivered. OTP verified by receiver."
        );
        trackingHistoryRepository.save(history);

        log.info("Shipment {} delivered successfully via OTP verification", trackingId);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Shipment delivered successfully!");
        response.put("trackingId", trackingId);
        response.put("deliveredAt", courier.getActualDelivery().toString());
        return response;
    }
}
