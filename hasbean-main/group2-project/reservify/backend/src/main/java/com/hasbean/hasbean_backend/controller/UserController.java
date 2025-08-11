package com.hasbean.hasbean_backend.controller;

import com.hasbean.hasbean_backend.model.User;
import com.hasbean.hasbean_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    @Autowired
    private UserRepository userRepository;
    

    // Tüm kullanıcıları getir
    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/count")
    public long getActiveUsersCount() {
        return userRepository.countByRole("User");
    }

    @GetMapping("/staff/count")
    public long getStaffCount() {
        return userRepository.countByRoleIn(List.of("Manager", "Admin"));
    }

    // Yeni kullanıcı ekle (eski genel kullanım)
    @PostMapping
    public User createUser(@RequestBody User user) {
        return userRepository.save(user);
    }

    // Kayıt endpointi (özellikle /api/auth/register için)
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        try {
            if (userRepository.findByEmail(user.getEmail()).isPresent()) {
                return ResponseEntity
                        .badRequest()
                        .body("Email already exists!");
            }

            // Password hashing yapılmalı - burada sadece örnek:
            userRepository.save(user);
            return ResponseEntity.ok("User registered successfully.");
        } catch (Exception e) {
            return ResponseEntity
                    .internalServerError()
                    .body("An error occurred during registration.");
        }
    }

    // Kullanıcı güncelle
    @PutMapping("/{id}")
    public ResponseEntity<User> updateUser(@PathVariable Long id, @RequestBody User updatedUser) {
        return userRepository.findById(id)
            .map(existingUser -> {
                existingUser.setName(updatedUser.getName());
                existingUser.setEmail(updatedUser.getEmail());
                existingUser.setPhone(updatedUser.getPhone());
                existingUser.setRole(updatedUser.getRole());
                userRepository.save(existingUser);
                return ResponseEntity.ok(existingUser);
            })
            .orElse(ResponseEntity.notFound().build());
    }

    // Kullanıcı sil
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        if (userRepository.existsById(id)) {
            userRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}