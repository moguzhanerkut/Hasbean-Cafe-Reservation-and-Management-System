package com.hasbean.hasbean_backend.repository;

import com.hasbean.hasbean_backend.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    // Özel sorgular gerekiyorsa burada tanımlayabilirsiniz
}