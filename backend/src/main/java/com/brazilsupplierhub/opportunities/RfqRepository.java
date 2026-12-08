package com.brazilsupplierhub.opportunities;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface RfqRepository extends JpaRepository<Rfq, UUID> {
    List<Rfq> findByStatusAndDemoTrueAndDeadlineAfterOrderByDeadlineAsc(String status, LocalDate date);
}
