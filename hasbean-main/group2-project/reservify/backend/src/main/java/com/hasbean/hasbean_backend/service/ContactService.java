package com.hasbean.hasbean_backend.service;

import com.hasbean.hasbean_backend.model.Contact;
import com.hasbean.hasbean_backend.repository.ContactRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ContactService {

    @Autowired
    private ContactRepository contactRepository;

    public Contact saveContact(Contact contact) {
        return contactRepository.save(contact);
    }
} 