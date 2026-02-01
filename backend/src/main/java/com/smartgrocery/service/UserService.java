package com.smartgrocery.service;

import com.smartgrocery.dto.AddToShoppingListRequest;
import com.smartgrocery.dto.GroceryItemDto;
import com.smartgrocery.dto.PageResponse;
import com.smartgrocery.dto.ShoppingListItemDto;
import com.smartgrocery.entity.GroceryItem;
import com.smartgrocery.entity.ShoppingListItem;
import com.smartgrocery.entity.User;
import com.smartgrocery.repository.GroceryItemRepository;
import com.smartgrocery.repository.ShoppingListItemRepository;
import com.smartgrocery.repository.UserRepository;
import com.smartgrocery.security.UserPrincipal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class UserService {

    private final GroceryItemRepository groceryItemRepository;
    private final ShoppingListItemRepository shoppingListItemRepository;
    private final UserRepository userRepository;

    public UserService(GroceryItemRepository groceryItemRepository,
                        ShoppingListItemRepository shoppingListItemRepository,
                        UserRepository userRepository) {
        this.groceryItemRepository = groceryItemRepository;
        this.shoppingListItemRepository = shoppingListItemRepository;
        this.userRepository = userRepository;
    }

    public PageResponse<GroceryItemDto> getApprovedItems(String name, String category, Pageable pageable) {
        Page<GroceryItem> page = groceryItemRepository.findApprovedItems(
                name != null && name.isBlank() ? null : name,
                category != null && category.isBlank() ? null : category,
                pageable);
        return toPageResponse(page.map(this::entityToDto));
    }

    public Optional<GroceryItemDto> getItemById(Long id) {
        return groceryItemRepository.findById(id)
                .filter(GroceryItem::isApproved)
                .map(this::entityToDto);
    }

    @Transactional
    public ShoppingListItemDto addToShoppingList(AddToShoppingListRequest request) {
        User user = currentUser();
        GroceryItem item = groceryItemRepository.findById(request.getGroceryItemId())
                .orElseThrow(() -> new IllegalArgumentException("Item not found"));
        if (!item.isApproved()) {
            throw new IllegalArgumentException("Item not approved");
        }
        ShoppingListItem sli = shoppingListItemRepository.findByUserAndGroceryItem(user, item)
                .orElse(null);
        if (sli != null) {
            sli.setQuantity(sli.getQuantity() + request.getQuantity());
        } else {
            sli = new ShoppingListItem();
            sli.setUser(user);
            sli.setGroceryItem(item);
            sli.setQuantity(request.getQuantity());
        }
        sli = shoppingListItemRepository.save(sli);
        return toDto(sli);
    }

    public PageResponse<ShoppingListItemDto> getShoppingList(Pageable pageable) {
        User user = currentUser();
        Page<ShoppingListItem> page = shoppingListItemRepository.findByUserOrderByAddedAtDesc(user, pageable);
        return toPageResponse(page.map(this::toDto));
    }

    @Transactional
    public void removeFromShoppingList(Long id) {
        User user = currentUser();
        ShoppingListItem sli = shoppingListItemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Shopping list item not found"));
        if (!sli.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Not your item");
        }
        shoppingListItemRepository.delete(sli);
    }

    @Transactional
    public ShoppingListItemDto updateQuantity(Long id, int quantity) {
        User user = currentUser();
        ShoppingListItem sli = shoppingListItemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Shopping list item not found"));
        if (!sli.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Not your item");
        }
        if (quantity < 1) {
            shoppingListItemRepository.delete(sli);
            return null;
        }
        sli.setQuantity(quantity);
        sli = shoppingListItemRepository.save(sli);
        return toDto(sli);
    }

    private User currentUser() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new IllegalStateException("User not found"));
    }

    private GroceryItemDto entityToDto(GroceryItem item) {
        return GroceryItemDto.builder()
                .id(item.getId())
                .externalId(item.getExternalId())
                .name(item.getName())
                .category(item.getCategory())
                .description(item.getDescription())
                .imageUrl(item.getImageUrl())
                .calories(item.getCalories())
                .brand(item.getBrand())
                .estimatedPrice(item.getEstimatedPrice())
                .nutrients(item.getNutrients())
                .build();
    }

    private ShoppingListItemDto toDto(ShoppingListItem sli) {
        return new ShoppingListItemDto(
                sli.getId(),
                entityToDto(sli.getGroceryItem()),
                sli.getQuantity(),
                sli.getAddedAt()
        );
    }

    private <T> PageResponse<T> toPageResponse(Page<T> page) {
        return new PageResponse<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isFirst(),
                page.isLast()
        );
    }
}
