package com.courier.dto;

public class AIEtaRequest {
    private String trackingId;
    private double distanceKm;
    private String route;
    private String pickupCity;
    private String deliveryCity;
    private int agentWorkload;

    public AIEtaRequest() {}

    public String getTrackingId() { return trackingId; }
    public void setTrackingId(String trackingId) { this.trackingId = trackingId; }
    public double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(double distanceKm) { this.distanceKm = distanceKm; }
    public String getRoute() { return route; }
    public void setRoute(String route) { this.route = route; }
    public String getPickupCity() { return pickupCity; }
    public void setPickupCity(String pickupCity) { this.pickupCity = pickupCity; }
    public String getDeliveryCity() { return deliveryCity; }
    public void setDeliveryCity(String deliveryCity) { this.deliveryCity = deliveryCity; }
    public int getAgentWorkload() { return agentWorkload; }
    public void setAgentWorkload(int agentWorkload) { this.agentWorkload = agentWorkload; }
}
