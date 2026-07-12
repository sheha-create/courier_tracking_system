package com.courier.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "trackingHistory")
public class TrackingHistory {

    @Id
    private String id;
    private String trackingId;
    private String location;
    private CourierStatus status;
    private String description;
    private LocalDateTime time = LocalDateTime.now();

    public TrackingHistory() {}

    public TrackingHistory(String trackingId, String location, CourierStatus status, String description) {
        this.trackingId = trackingId;
        this.location = location;
        this.status = status;
        this.description = description;
        this.time = LocalDateTime.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTrackingId() { return trackingId; }
    public void setTrackingId(String trackingId) { this.trackingId = trackingId; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public CourierStatus getStatus() { return status; }
    public void setStatus(CourierStatus status) { this.status = status; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public LocalDateTime getTime() { return time; }
    public void setTime(LocalDateTime time) { this.time = time; }
}
