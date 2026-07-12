package com.courier.service;

import com.courier.model.TrackingHistory;
import com.courier.repository.TrackingHistoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TrackingHistoryService {

    private final TrackingHistoryRepository trackingHistoryRepository;

    public TrackingHistoryService(TrackingHistoryRepository trackingHistoryRepository) {
        this.trackingHistoryRepository = trackingHistoryRepository;
    }

    public List<TrackingHistory> getHistoryByTrackingId(String trackingId) {
        return trackingHistoryRepository.findByTrackingIdOrderByTimeAsc(trackingId);
    }

    public TrackingHistory addHistory(TrackingHistory history) {
        return trackingHistoryRepository.save(history);
    }
}
