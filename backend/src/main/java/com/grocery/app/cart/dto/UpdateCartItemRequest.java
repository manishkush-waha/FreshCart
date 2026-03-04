package com.grocery.app.cart.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateCartItemRequest {
    @NotNull
    private Long cartItemId;

    @NotNull
    @Min(1)
    private Integer quantity;
}
