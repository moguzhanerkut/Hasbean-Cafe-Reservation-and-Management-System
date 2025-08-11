package com.hasbean.hasbean_backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "products")
@Data // Getter, setter, toString gibi temel metotları otomatik oluşturur.
@NoArgsConstructor
@AllArgsConstructor
public class Product {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String description;
    private Double price;
    private String category;
    private Boolean featured;

    // Yeni eklenen alan
    private String image;

    // Eğer @Data ile sorun oluyorsa manuel getter/setter ekle:
    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }
}   