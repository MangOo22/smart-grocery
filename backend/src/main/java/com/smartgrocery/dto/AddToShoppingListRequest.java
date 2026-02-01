package com.smartgrocery.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class AddToShoppingListRequest {

    @NotNull
    private Long groceryItemId;

    @Min(1)
    private int quantity = 1;
}
