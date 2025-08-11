package com.hasbean.hasbean_backend.service;

import com.hasbean.hasbean_backend.model.User;
import com.hasbean.hasbean_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder; // ✅ Now using BCrypt

    public boolean validateUser(String email, String password) {
        return userRepository.findByEmail(email)
                .map(user -> passwordEncoder.matches(password, user.getPassword()))
                .orElse(false);
    }

    public String registerUser(String email, String password, String name, String phone, String role) {
        boolean exists = userRepository.findByEmail(email).isPresent();
        if (exists) {
            return "exists";
        }

        User newUser = new User();
        newUser.setEmail(email);
        newUser.setPassword(passwordEncoder.encode(password)); // ✅ Hash the password
        newUser.setName(name);
        newUser.setPhone(phone);
        newUser.setRole(role);

        userRepository.save(newUser);
        return "success";
    }
}