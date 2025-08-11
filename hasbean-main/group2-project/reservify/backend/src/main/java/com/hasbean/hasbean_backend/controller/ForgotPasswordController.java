package com.hasbean.hasbean_backend.controller;


import com.hasbean.hasbean_backend.service.ForgotPasswordService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map; // <-- BU SATIR ÇOK ÖNEMLİ!


@RestController
@RequestMapping("/api/auth")
public class ForgotPasswordController {

    @Autowired
    private ForgotPasswordService service;

    @PostMapping("/forgot-password")
    public ResponseEntity<?> sendCode(@RequestBody Map<String, String> body) {
        String result = service.sendVerificationCode(body.get("email"));
        if (result.equals("not_found")) {
            return ResponseEntity.status(404).body("Email not found");
        }
        return ResponseEntity.ok("Verification code sent");
    }

    @PostMapping("/verify-code")
    public ResponseEntity<?> verifyCode(@RequestBody Map<String, String> body) {
        boolean valid = service.verifyCode(body.get("email"), body.get("code"));
        if (valid) {
            return ResponseEntity.ok("Verified");
        } else {
            return ResponseEntity.status(400).body("Invalid or expired code");
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> body) {
        boolean success = service.updatePassword(body.get("email"), body.get("newPassword"));
        return success ? ResponseEntity.ok("Password updated") : ResponseEntity.status(404).body("User not found");
    }
}
