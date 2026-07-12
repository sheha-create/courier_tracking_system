package com.courier.repository;

import com.courier.model.Courier;
import com.courier.model.CourierStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourierRepository extends MongoRepository<Courier, String> {
    Optional<Courier> findByTrackingId(String trackingId);
    List<Courier> findByAssignedAgent(String agentId);
    List<Courier> findByStatus(CourierStatus status);
    List<Courier> findByCreatedBy(String userId);
    List<Courier> findBySenderEmail(String email);
    List<Courier> findByReceiverEmail(String email);
    long countByStatus(CourierStatus status);
    boolean existsByTrackingId(String trackingId);
}
