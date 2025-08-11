package com.hasbean.hasbean_backend.repository;

import com.hasbean.hasbean_backend.model.VerificationCode;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface VerificationCodeRepository extends JpaRepository<VerificationCode, Long> {
    Optional<VerificationCode> findByEmailAndCode(String email, String code);

    Optional<VerificationCode> findTopByEmailOrderByExpiryDesc(String email);
}
