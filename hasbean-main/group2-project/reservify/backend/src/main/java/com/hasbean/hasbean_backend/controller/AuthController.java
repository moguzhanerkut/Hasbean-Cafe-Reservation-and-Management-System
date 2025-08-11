package com.hasbean.hasbean_backend.controller;

import com.hasbean.hasbean_backend.model.User;
import com.hasbean.hasbean_backend.repository.UserRepository;
import com.hasbean.hasbean_backend.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String password = payload.get("password");

        boolean isValid = authService.validateUser(email, password);
        if (isValid) {
            return ResponseEntity.ok(Map.of(
                    "message", "Login successful",
                    "email", email));
        } else {
            return ResponseEntity.status(401).body(Map.of(
                    "error", "Invalid email or password"));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String password = payload.get("password");
        String name = payload.get("name");
        String phone = payload.get("phone");
        String role = payload.get("role");

        String result = authService.registerUser(email, password, name, phone, role);

        if (result.equals("exists")) {
            return ResponseEntity.status(409).body(Map.of("error", "User already exists"));
        }

        return ResponseEntity.ok(Map.of("message", "User registered successfully"));
    }

    @GetMapping("/user/{email}")
    public ResponseEntity<?> getUser(@PathVariable String email) {
        Optional<User> user = userRepository.findByEmail(email);
        return user.<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(404).body("User not found"));
    }

    // 🔥 This is the new endpoint to update profile info 🔥
    @PutMapping("/user/update")
    public ResponseEntity<?> updateUser(@RequestBody User updatedUser) {
        Optional<User> existing = userRepository.findByEmail(updatedUser.getEmail());
        if (existing.isEmpty())
            return ResponseEntity.notFound().build();

        User user = existing.get();
        user.setName(updatedUser.getName());
        user.setPhone(updatedUser.getPhone());
        userRepository.save(user);
        return ResponseEntity.ok("User updated");
    }
}
