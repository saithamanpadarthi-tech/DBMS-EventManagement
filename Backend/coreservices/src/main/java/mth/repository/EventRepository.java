package mth.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import mth.models.Events;

@Repository
public interface EventRepository extends JpaRepository<Events, Long> {
}
