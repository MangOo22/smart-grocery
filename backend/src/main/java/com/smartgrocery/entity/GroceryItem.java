package com.smartgrocery.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "grocery_items", indexes = {
        @Index(name = "idx_grocery_external_id", columnList = "externalId"),
        @Index(name = "idx_grocery_category", columnList = "category"),
        @Index(name = "idx_grocery_name", columnList = "name")
})
@Getter
@Setter
@NoArgsConstructor
public class GroceryItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 50)
    private String externalId;

    @Column(nullable = false, length = 255)
    private String name;

    @Column(length = 100)
    private String category;

    @Column(length = 2000)
    private String description;

    @Column(length = 500)
    private String imageUrl;

    private Integer calories;

    @Column(length = 100)
    private String brand;

    @Column(precision = 10, scale = 2)
    private BigDecimal estimatedPrice;

    @Column(length = 2000)
    private String nutrients;

    @Column(nullable = false)
    private boolean approved = true;

    private Instant createdAt = Instant.now();

    public GroceryItem(String externalId, String name, String category, String description,
                       String imageUrl, Integer calories, String brand, BigDecimal estimatedPrice, String nutrients) {
        this.externalId = externalId;
        this.name = name;
        this.category = category;
        this.description = description;
        this.imageUrl = imageUrl;
        this.calories = calories;
        this.brand = brand;
        this.estimatedPrice = estimatedPrice;
        this.nutrients = nutrients;
    }
}
