package com.courier.repository;

import com.courier.model.TrackingHistory;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TrackingHistoryRepository extends MongoRepository<TrackingHistory, String> {
    List<TrackingHistory> findByTrackingIdOrderByTimeAsc(String trackingId);
    List<TrackingHistory> findByTrackingId(String trackingId);
    void deleteByTrackingId(String trackingId);
}
