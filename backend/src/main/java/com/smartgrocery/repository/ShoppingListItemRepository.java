package com.smartgrocery.repository;

import com.smartgrocery.entity.GroceryItem;
import com.smartgrocery.entity.ShoppingListItem;
import com.smartgrocery.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ShoppingListItemRepository extends JpaRepository<ShoppingListItem, Long> {

    Page<ShoppingListItem> findByUserOrderByAddedAtDesc(User user, Pageable pageable);

    boolean existsByUserAndGroceryItem(User user, GroceryItem groceryItem);

    Optional<ShoppingListItem> findByUserAndGroceryItem(User user, GroceryItem groceryItem);
}
