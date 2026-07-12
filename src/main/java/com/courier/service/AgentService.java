package com.courier.service;

import com.courier.exception.BadRequestException;
import com.courier.exception.ResourceNotFoundException;
import com.courier.model.Agent;
import com.courier.repository.AgentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AgentService {

    private static final Logger log = LoggerFactory.getLogger(AgentService.class);

    private final AgentRepository agentRepository;

    public AgentService(AgentRepository agentRepository) {
        this.agentRepository = agentRepository;
    }

    public Agent createAgent(Agent agent) {
        if (agentRepository.existsByPhone(agent.getPhone())) {
            throw new BadRequestException("Agent with phone " + agent.getPhone() + " already exists");
        }
        Agent saved = agentRepository.save(agent);
        log.info("Agent created: {}", saved.getId());
        return saved;
    }

    public Agent getById(String id) {
        return agentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Agent", "id", id));
    }

    public List<Agent> getAllAgents() {
        return agentRepository.findAll();
    }

    public List<Agent> getAvailableAgents() {
        return agentRepository.findByAvailableTrue();
    }

    public Agent updateAgent(String id, Agent updated) {
        Agent agent = getById(id);
        agent.setName(updated.getName());
        agent.setPhone(updated.getPhone());
        agent.setEmail(updated.getEmail());
        agent.setVehicle(updated.getVehicle());
        agent.setVehicleNumber(updated.getVehicleNumber());
        agent.setCurrentLocation(updated.getCurrentLocation());
        agent.setAvailable(updated.isAvailable());
        return agentRepository.save(agent);
    }

    public void deleteAgent(String id) {
        Agent agent = getById(id);
        agentRepository.delete(agent);
        log.info("Agent deleted: {}", id);
    }

    public Agent assignOrder(String agentId, String trackingId) {
        Agent agent = getById(agentId);
        if (!agent.getAssignedOrders().contains(trackingId)) {
            agent.getAssignedOrders().add(trackingId);
            agent.setTotalDeliveries(agent.getTotalDeliveries() + 1);
        }
        return agentRepository.save(agent);
    }

    public Agent completeDelivery(String agentId, String trackingId) {
        Agent agent = getById(agentId);
        agent.getAssignedOrders().remove(trackingId);
        agent.setSuccessfulDeliveries(agent.getSuccessfulDeliveries() + 1);
        return agentRepository.save(agent);
    }
}
