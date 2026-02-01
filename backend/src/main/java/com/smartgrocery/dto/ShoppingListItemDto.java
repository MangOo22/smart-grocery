package com.smartgrocery.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ShoppingListItemDto {

    private Long id;
    private GroceryItemDto groceryItem;
    private int quantity;
    private Instant addedAt;
}
