package com.courier.repository;

import com.courier.model.Agent;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AgentRepository extends MongoRepository<Agent, String> {
    Optional<Agent> findByPhone(String phone);
    Optional<Agent> findByEmail(String email);
    List<Agent> findByAvailableTrue();
    boolean existsByPhone(String phone);
}
