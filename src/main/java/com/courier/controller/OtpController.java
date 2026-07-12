package com.courier.controller;

import com.courier.dto.OtpVerifyRequest;
import com.courier.service.OtpService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/otp")
@Tag(name = "OTP", description = "OTP generation and verification for delivery confirmation")
public class OtpController {

    private final OtpService otpService;

    public OtpController(OtpService otpService) {
        this.otpService = otpService;
    }

    @PostMapping("/generate")
    @Operation(summary = "Generate OTP for a shipment and send to receiver's email")
    public ResponseEntity<Map<String, String>> generateOtp(@RequestParam String trackingId) {
        return ResponseEntity.ok(otpService.generateOtp(trackingId));
    }

    @PostMapping("/verify")
    @Operation(summary = "Verify OTP and mark shipment as delivered")
    public ResponseEntity<Map<String, Object>> verifyOtp(@Valid @RequestBody OtpVerifyRequest request) {
        return ResponseEntity.ok(otpService.verifyOtp(request.getTrackingId(), request.getOtp()));
    }
}
