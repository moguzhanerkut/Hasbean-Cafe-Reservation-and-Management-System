package com.hasbean.hasbean_backend.repository;

import com.hasbean.hasbean_backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    long countByRoleIn(List<String> roles);
    long countByRole(String role);
}
