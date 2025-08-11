package com.hasbean.hasbean_backend.service;

import com.hasbean.hasbean_backend.model.User;
import com.hasbean.hasbean_backend.model.VerificationCode;
import com.hasbean.hasbean_backend.repository.UserRepository;
import com.hasbean.hasbean_backend.repository.VerificationCodeRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;

@Service
public class ForgotPasswordService {

    @Autowired
    private VerificationCodeRepository codeRepo;

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private JavaMailSender mailSender;

    public String sendVerificationCode(String email) {
        Optional<User> userOpt = userRepo.findByEmail(email);
        if (userOpt.isEmpty()) {
            return "not_found";
        }

        String code = String.format("%06d", new Random().nextInt(999999));
        VerificationCode verificationCode = new VerificationCode();
        verificationCode.setEmail(email);
        verificationCode.setCode(code);
        verificationCode.setExpiry(LocalDateTime.now().plusMinutes(10));
        codeRepo.save(verificationCode);

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("HasBean Password Reset Code");
        message.setText("Your verification code is: " + code);
        System.out.println("Trying to send email to: " + email);
        try {
            mailSender.send(message);
            System.out.println("Mail sent successfully!");
        } catch (Exception e) {
            System.out.println("Mail sending failed!");
            e.printStackTrace();
        }

        return "sent";
    }

    public boolean verifyCode(String email, String code) {
        return codeRepo.findByEmailAndCode(email, code)
                .filter(c -> c.getExpiry().isAfter(LocalDateTime.now()))
                .isPresent();
    }

    public boolean updatePassword(String email, String newPassword) {
        Optional<User> userOpt = userRepo.findByEmail(email);
        if (userOpt.isEmpty())
            return false;

        User user = userOpt.get();
        user.setPassword(new BCryptPasswordEncoder().encode(newPassword));
        userRepo.save(user);
        return true;
    }
}
