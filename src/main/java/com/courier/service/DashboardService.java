package com.courier.service;

import com.courier.dto.DashboardResponse;
import com.courier.model.Agent;
import com.courier.model.CourierStatus;
import com.courier.repository.AgentRepository;
import com.courier.repository.CourierRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final CourierRepository courierRepository;
    private final AgentRepository agentRepository;

    public DashboardService(CourierRepository courierRepository, AgentRepository agentRepository) {
        this.courierRepository = courierRepository;
        this.agentRepository = agentRepository;
    }

    public DashboardResponse getDashboardStats() {
        long total = courierRepository.count();
        long delivered = courierRepository.countByStatus(CourierStatus.DELIVERED);
        long inTransit = courierRepository.countByStatus(CourierStatus.IN_TRANSIT);
        long outForDelivery = courierRepository.countByStatus(CourierStatus.OUT_FOR_DELIVERY);
        long booked = courierRepository.countByStatus(CourierStatus.BOOKED);
        long pickedUp = courierRepository.countByStatus(CourierStatus.PICKED_UP);
        long failed = courierRepository.countByStatus(CourierStatus.FAILED);
        long cancelled = courierRepository.countByStatus(CourierStatus.CANCELLED);
        long returned = courierRepository.countByStatus(CourierStatus.RETURNED);

        long active = inTransit + outForDelivery + pickedUp;
        long pending = booked;

        double deliveryRate = total > 0 ? (double) delivered / total * 100 : 0;

        // Aggregate revenue from all couriers
        List<com.courier.model.Courier> allCouriers = courierRepository.findAll();
        double totalRevenue = allCouriers.stream().mapToDouble(com.courier.model.Courier::getCharges).sum();

        long totalAgents = agentRepository.count();

        // Status distribution chart data
        List<Map<String, Object>> statusDist = new ArrayList<>();
        addStatusEntry(statusDist, "Delivered", delivered, "#10B981");
        addStatusEntry(statusDist, "In Transit", inTransit, "#3B82F6");
        addStatusEntry(statusDist, "Out for Delivery", outForDelivery, "#F59E0B");
        addStatusEntry(statusDist, "Booked", booked, "#8B5CF6");
        addStatusEntry(statusDist, "Failed", failed, "#EF4444");
        addStatusEntry(statusDist, "Cancelled", cancelled, "#6B7280");
        addStatusEntry(statusDist, "Returned", returned, "#EC4899");

        // Agent performance chart data
        List<Map<String, Object>> agentPerf = new ArrayList<>();
        List<Agent> agents = agentRepository.findAll();
        for (Agent agent : agents) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("name", agent.getName());
            entry.put("total", agent.getTotalDeliveries());
            entry.put("successful", agent.getSuccessfulDeliveries());
            agentPerf.add(entry);
        }

        // Monthly deliveries - mock for demo
        List<Map<String, Object>> monthly = buildMonthlyData();

        // Daily orders - mock for demo
        List<Map<String, Object>> daily = buildDailyData();

        return new DashboardResponse(
                total,
                active,
                delivered,
                pending,
                failed,
                totalRevenue,
                totalAgents,
                Math.round(deliveryRate * 10.0) / 10.0,
                monthly,
                daily,
                statusDist,
                agentPerf,
                new ArrayList<>() // delivery trends
        );
    }

    private void addStatusEntry(List<Map<String, Object>> list, String label, long count, String color) {
        Map<String, Object> entry = new HashMap<>();
        entry.put("label", label);
        entry.put("value", count);
        entry.put("color", color);
        list.add(entry);
    }

    private List<Map<String, Object>> buildMonthlyData() {
        String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};
        List<Map<String, Object>> data = new ArrayList<>();
        for (String month : months) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("month", month);
            entry.put("deliveries", (int) (Math.random() * 150 + 50));
            entry.put("revenue", (int) (Math.random() * 15000 + 5000));
            data.add(entry);
        }
        return data;
    }

    private List<Map<String, Object>> buildDailyData() {
        String[] days = {"Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"};
        List<Map<String, Object>> data = new ArrayList<>();
        for (String day : days) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("day", day);
            entry.put("orders", (int) (Math.random() * 40 + 10));
            data.add(entry);
        }
        return data;
    }
}
