package com.courier.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Async
    public void sendOtpEmail(String toEmail, String receiverName, String otp, String trackingId) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("[CourierTrack] Delivery OTP for " + trackingId);
            message.setText(
                    "Dear " + receiverName + ",\n\n" +
                    "Your courier with Tracking ID: " + trackingId + " is out for delivery.\n\n" +
                    "Your One-Time Password (OTP) for delivery verification is:\n\n" +
                    "   " + otp + "\n\n" +
                    "Please provide this OTP to the delivery agent upon receiving your parcel.\n\n" +
                    "This OTP is valid for this delivery only.\n\n" +
                    "Thank you for using CourierTrack!\n\n" +
                    "Best regards,\nCourierTrack Team"
            );
            mailSender.send(message);
            log.info("OTP email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send OTP email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Async
    public void sendStatusUpdateEmail(String toEmail, String receiverName, String trackingId, String status) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("[CourierTrack] Status Update for " + trackingId);
            message.setText(
                    "Dear " + receiverName + ",\n\n" +
                    "Your shipment status has been updated.\n\n" +
                    "Tracking ID: " + trackingId + "\n" +
                    "Current Status: " + status + "\n\n" +
                    "Track your shipment at: http://localhost:5173/track/" + trackingId + "\n\n" +
                    "Thank you for using CourierTrack!\n\n" +
                    "Best regards,\nCourierTrack Team"
            );
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send status email to {}: {}", toEmail, e.getMessage());
        }
    }
}
