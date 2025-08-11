package com.hasbean.hasbean_backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendReservationConfirmation(String toEmail, String name, String date, String time, int personCount) {
        String subject = "Your Reservation is Confirmed!";
        String body = String.format(
            "Dear %s,\n\nYour reservation has been successfully confirmed.\n\n" +
            "📅 Date: %s\n⏰ Time: %s\n👥 Guests: %d\n\nWe look forward to welcoming you!\n\n- Hasbean Café",
            name, date, time, personCount
        );

        System.out.println("✅ Mail gönderiliyor: " + toEmail);

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("doagunel@gmail.com");
        message.setTo(toEmail);
        message.setSubject(subject);
        message.setText(body);

        mailSender.send(message);
    }
}