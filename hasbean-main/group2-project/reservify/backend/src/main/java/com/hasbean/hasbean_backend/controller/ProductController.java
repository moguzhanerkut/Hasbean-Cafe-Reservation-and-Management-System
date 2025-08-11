package com.hasbean.hasbean_backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hasbean.hasbean_backend.model.Product;
import com.hasbean.hasbean_backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/products")
@CrossOrigin("http://localhost:5173")
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ObjectMapper objectMapper;

    // GET: Tüm ürünleri getir
    @GetMapping
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    @GetMapping("/count")
    public long getProductCount() {
        return productRepository.count();
    }

    // POST: Yeni ürün ekle (image URL desteği ile)
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Product> createProduct(
            @RequestPart("product") String productJson,
            @RequestPart(value = "imageUrl", required = false) String imageUrl
    ) {
        try {
            Product product = objectMapper.readValue(productJson, Product.class);

            // imageUrl değeri varsa direkt olarak product nesnesine ata
            if (imageUrl != null && !imageUrl.isEmpty()) {
                product.setImage(imageUrl);
            }

            Product savedProduct = productRepository.save(product);
            return ResponseEntity.ok(savedProduct);
        } catch (IOException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // PUT: Ürünü güncelle (image URL ile)
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Product> updateProduct(
            @PathVariable Long id,
            @RequestPart("product") String productJson,
            @RequestPart(value = "imageUrl", required = false) String imageUrl
    ) {
        try {
            Optional<Product> optionalProduct = productRepository.findById(id);
            if (optionalProduct.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Product updatedProduct = objectMapper.readValue(productJson, Product.class);
            Product existingProduct = optionalProduct.get();

            existingProduct.setName(updatedProduct.getName());
            existingProduct.setDescription(updatedProduct.getDescription());
            existingProduct.setPrice(updatedProduct.getPrice());
            existingProduct.setCategory(updatedProduct.getCategory());
            existingProduct.setFeatured(updatedProduct.getFeatured());

            // Eğer productJson içinde image değeri varsa, onu kullan
            if (updatedProduct.getImage() != null && !updatedProduct.getImage().isEmpty()) {
                existingProduct.setImage(updatedProduct.getImage());
            }
            
            // imageUrl parametresi varsa, o değeri kullan (bu, ayrı bir form alanı olarak geliyorsa)
            if (imageUrl != null && !imageUrl.isEmpty()) {
                existingProduct.setImage(imageUrl);
            }

            Product saved = productRepository.save(existingProduct);
            return ResponseEntity.ok(saved);

        } catch (IOException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // DELETE: Ürün sil
    @DeleteMapping("/{id}")
    public void deleteProduct(@PathVariable Long id) {
        productRepository.deleteById(id);
    }
}