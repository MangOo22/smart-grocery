package com.smartgrocery.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroceryItemDto {

    private Long id;
    private String externalId;
    private String name;
    private String category;
    private String description;
    private String imageUrl;
    private Integer calories;
    private String brand;
    private BigDecimal estimatedPrice;
    private String nutrients;
}
