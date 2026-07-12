package com.courier.util;

import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Component
public class TrackingIdGenerator {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMdd");

    /**
     * Generates a unique tracking ID in the format: CTS-YYYYMMDD-XXXX
     * Example: CTS-20240712-A3F7
     */
    public String generate() {
        String date = LocalDateTime.now().format(DATE_FORMAT);
        String unique = UUID.randomUUID().toString()
                .replace("-", "")
                .substring(0, 6)
                .toUpperCase();
        return "CTS-" + date + "-" + unique;
    }
}
