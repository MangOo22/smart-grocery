package com.smartgrocery.service;

import com.smartgrocery.dto.GroceryItemDto;
import com.smartgrocery.dto.MealDbMealDto;
import com.smartgrocery.dto.PageResponse;
import com.smartgrocery.entity.GroceryItem;
import com.smartgrocery.repository.GroceryItemRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final MealDbClient mealDbClient;
    private final GroceryItemRepository groceryItemRepository;

    private static final String BRAND = "TheMealDB";
    private static final BigDecimal DEFAULT_PRICE = BigDecimal.valueOf(0);

    public AdminService(MealDbClient mealDbClient, GroceryItemRepository groceryItemRepository) {
        this.mealDbClient = mealDbClient;
        this.groceryItemRepository = groceryItemRepository;
    }

    public List<GroceryItemDto> searchExternalApi(String name, String category, String firstLetter) {
        List<MealDbMealDto> meals = new ArrayList<>();
        if (name != null && !name.isBlank()) {
            meals = mealDbClient.searchByName(name);
        } else if (category != null && !category.isBlank()) {
            meals = mealDbClient.filterByCategory(category);
        } else if (firstLetter != null && firstLetter.length() == 1) {
            meals = mealDbClient.searchByFirstLetter(firstLetter);
        }
        return meals.stream().map(this::mealToDto).collect(Collectors.toList());
    }

    @Transactional
    public GroceryItemDto addItem(GroceryItemDto dto) {
        if (groceryItemRepository.existsByExternalId(dto.getExternalId())) {
            throw new IllegalArgumentException("Item already exists: " + dto.getExternalId());
        }
        GroceryItem item = dtoToEntity(dto);
        item = groceryItemRepository.save(item);
        return entityToDto(item);
    }

    @Transactional
    public List<GroceryItemDto> bulkAdd(List<GroceryItemDto> items) {
        List<GroceryItemDto> added = new ArrayList<>();
        for (GroceryItemDto dto : items) {
            if (!groceryItemRepository.existsByExternalId(dto.getExternalId())) {
                GroceryItem item = dtoToEntity(dto);
                item = groceryItemRepository.save(item);
                added.add(entityToDto(item));
            }
        }
        return added;
    }

    @Transactional
    public void removeItem(Long id) {
        groceryItemRepository.deleteById(id);
    }

    public PageResponse<GroceryItemDto> getApprovedItems(Pageable pageable) {
        Page<GroceryItemDto> page = groceryItemRepository.findAll(pageable).map(this::entityToDto);
        return new PageResponse<>(page.getContent(), page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages(), page.isFirst(), page.isLast());
    }

    public Optional<GroceryItemDto> getItemById(Long id) {
        return groceryItemRepository.findById(id).map(this::entityToDto);
    }

    private GroceryItemDto mealToDto(MealDbMealDto meal) {
        return GroceryItemDto.builder()
                .externalId(meal.getIdMeal())
                .name(meal.getStrMeal())
                .category(meal.getStrCategory())
                .description(meal.getDescription())
                .imageUrl(meal.getStrMealThumb())
                .calories(null)
                .brand(BRAND)
                .estimatedPrice(DEFAULT_PRICE)
                .nutrients(meal.getNutrientsText())
                .build();
    }

    private GroceryItem dtoToEntity(GroceryItemDto dto) {
        GroceryItem item = new GroceryItem(
                dto.getExternalId(),
                dto.getName(),
                dto.getCategory(),
                dto.getDescription(),
                dto.getImageUrl(),
                dto.getCalories(),
                dto.getBrand() != null ? dto.getBrand() : BRAND,
                dto.getEstimatedPrice() != null ? dto.getEstimatedPrice() : DEFAULT_PRICE,
                dto.getNutrients()
        );
        return item;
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
}
