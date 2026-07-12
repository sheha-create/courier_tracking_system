package com.courier.dto;

import com.courier.model.CourierStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CourierStatusUpdateRequest {

    @NotBlank(message = "Tracking ID is required")
    private String trackingId;

    @NotNull(message = "Status is required")
    private CourierStatus status;

    private String location;
    private String description;

    public CourierStatusUpdateRequest() {}

    public String getTrackingId() { return trackingId; }
    public void setTrackingId(String trackingId) { this.trackingId = trackingId; }
    public CourierStatus getStatus() { return status; }
    public void setStatus(CourierStatus status) { this.status = status; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
