package mth.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import mth.models.Registrations;

@Repository
public interface RegistrationRepository extends JpaRepository<Registrations, Long> {
}
