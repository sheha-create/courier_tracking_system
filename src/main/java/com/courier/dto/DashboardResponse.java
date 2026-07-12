package com.courier.dto;

import java.util.List;
import java.util.Map;

public class DashboardResponse {

    private long totalOrders;
    private long activeOrders;
    private long deliveredOrders;
    private long pendingOrders;
    private long failedOrders;
    private double totalRevenue;
    private long totalAgents;
    private double onTimeDeliveryRate;

    private List<Map<String, Object>> monthlyDeliveries;
    private List<Map<String, Object>> dailyOrders;
    private List<Map<String, Object>> statusDistribution;
    private List<Map<String, Object>> agentPerformance;
    private List<Map<String, Object>> deliveryTrends;

    public DashboardResponse() {}

    public DashboardResponse(long totalOrders, long activeOrders, long deliveredOrders, long pendingOrders, 
                             long failedOrders, double totalRevenue, long totalAgents, double onTimeDeliveryRate, 
                             List<Map<String, Object>> monthlyDeliveries, List<Map<String, Object>> dailyOrders, 
                             List<Map<String, Object>> statusDistribution, List<Map<String, Object>> agentPerformance, 
                             List<Map<String, Object>> deliveryTrends) {
        this.totalOrders = totalOrders;
        this.activeOrders = activeOrders;
        this.deliveredOrders = deliveredOrders;
        this.pendingOrders = pendingOrders;
        this.failedOrders = failedOrders;
        this.totalRevenue = totalRevenue;
        this.totalAgents = totalAgents;
        this.onTimeDeliveryRate = onTimeDeliveryRate;
        this.monthlyDeliveries = monthlyDeliveries;
        this.dailyOrders = dailyOrders;
        this.statusDistribution = statusDistribution;
        this.agentPerformance = agentPerformance;
        this.deliveryTrends = deliveryTrends;
    }

    public long getTotalOrders() { return totalOrders; }
    public void setTotalOrders(long totalOrders) { this.totalOrders = totalOrders; }
    public long getActiveOrders() { return activeOrders; }
    public void setActiveOrders(long activeOrders) { this.activeOrders = activeOrders; }
    public long getDeliveredOrders() { return deliveredOrders; }
    public void setDeliveredOrders(long deliveredOrders) { this.deliveredOrders = deliveredOrders; }
    public long getPendingOrders() { return pendingOrders; }
    public void setPendingOrders(long pendingOrders) { this.pendingOrders = pendingOrders; }
    public long getFailedOrders() { return failedOrders; }
    public void setFailedOrders(long failedOrders) { this.failedOrders = failedOrders; }
    public double getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(double totalRevenue) { this.totalRevenue = totalRevenue; }
    public long getTotalAgents() { return totalAgents; }
    public void setTotalAgents(long totalAgents) { this.totalAgents = totalAgents; }
    public double getOnTimeDeliveryRate() { return onTimeDeliveryRate; }
    public void setOnTimeDeliveryRate(double onTimeDeliveryRate) { this.onTimeDeliveryRate = onTimeDeliveryRate; }
    public List<Map<String, Object>> getMonthlyDeliveries() { return monthlyDeliveries; }
    public void setMonthlyDeliveries(List<Map<String, Object>> monthlyDeliveries) { this.monthlyDeliveries = monthlyDeliveries; }
    public List<Map<String, Object>> getDailyOrders() { return dailyOrders; }
    public void setDailyOrders(List<Map<String, Object>> dailyOrders) { this.dailyOrders = dailyOrders; }
    public List<Map<String, Object>> getStatusDistribution() { return statusDistribution; }
    public void setStatusDistribution(List<Map<String, Object>> statusDistribution) { this.statusDistribution = statusDistribution; }
    public List<Map<String, Object>> getAgentPerformance() { return agentPerformance; }
    public void setAgentPerformance(List<Map<String, Object>> agentPerformance) { this.agentPerformance = agentPerformance; }
    public List<Map<String, Object>> getDeliveryTrends() { return deliveryTrends; }
    public void setDeliveryTrends(List<Map<String, Object>> deliveryTrends) { this.deliveryTrends = deliveryTrends; }
}
