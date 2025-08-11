package com.hasbean.hasbean_backend.repository;

import com.hasbean.hasbean_backend.model.Contact;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactRepository extends JpaRepository<Contact, Long> {
} 