package com.smartgrocery.controller;

import com.smartgrocery.dto.AddToShoppingListRequest;
import com.smartgrocery.dto.GroceryItemDto;
import com.smartgrocery.dto.PageResponse;
import com.smartgrocery.dto.ShoppingListItemDto;
import com.smartgrocery.dto.UpdateQuantityRequest;
import com.smartgrocery.service.UserService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api")
@PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/items")
    public ResponseEntity<PageResponse<GroceryItemDto>> getApprovedItems(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String category) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("name"));
        PageResponse<GroceryItemDto> result = userService.getApprovedItems(name, category, pageable);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/items/{id}")
    public ResponseEntity<GroceryItemDto> getItemById(@PathVariable Long id) {
        return userService.getItemById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/user/shopping-list")
    public ResponseEntity<ShoppingListItemDto> addToShoppingList(@Valid @RequestBody AddToShoppingListRequest request) {
        ShoppingListItemDto dto = userService.addToShoppingList(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    @GetMapping("/user/shopping-list")
    public ResponseEntity<PageResponse<ShoppingListItemDto>> getShoppingList(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "addedAt"));
        return ResponseEntity.ok(userService.getShoppingList(pageable));
    }

    @PutMapping("/user/shopping-list/{id}")
    public ResponseEntity<ShoppingListItemDto> updateQuantity(@PathVariable Long id,
                                                               @Valid @RequestBody UpdateQuantityRequest request) {
        ShoppingListItemDto dto = userService.updateQuantity(id, request.getQuantity());
        if (dto == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(dto);
    }

    @DeleteMapping("/user/shopping-list/{id}")
    public ResponseEntity<Void> removeFromShoppingList(@PathVariable Long id) {
        userService.removeFromShoppingList(id);
        return ResponseEntity.noContent().build();
    }
}
