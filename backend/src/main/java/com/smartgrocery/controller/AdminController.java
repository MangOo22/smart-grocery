package com.smartgrocery.controller;

import com.smartgrocery.dto.GroceryItemDto;
import com.smartgrocery.service.AdminService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/mealdb/search")
    public ResponseEntity<List<GroceryItemDto>> searchExternalApi(
            @RequestParam(required = false) String s,
            @RequestParam(required = false) String c,
            @RequestParam(required = false) String f) {
        List<GroceryItemDto> items = adminService.searchExternalApi(s, c, f);
        return ResponseEntity.ok(items);
    }

    @PostMapping("/items")
    public ResponseEntity<GroceryItemDto> addItem(@RequestBody GroceryItemDto dto) {
        GroceryItemDto saved = adminService.addItem(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PostMapping("/items/bulk")
    public ResponseEntity<List<GroceryItemDto>> bulkAdd(@RequestBody List<GroceryItemDto> items) {
        List<GroceryItemDto> added = adminService.bulkAdd(items);
        return ResponseEntity.status(HttpStatus.CREATED).body(added);
    }

    @DeleteMapping("/items/{id}")
    public ResponseEntity<Void> removeItem(@PathVariable Long id) {
        adminService.removeItem(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/items")
    public ResponseEntity<com.smartgrocery.dto.PageResponse<GroceryItemDto>> getApprovedItems(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        return ResponseEntity.ok(adminService.getApprovedItems(pageable));
    }
}
