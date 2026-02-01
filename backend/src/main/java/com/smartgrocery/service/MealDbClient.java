package com.smartgrocery.service;

import com.smartgrocery.dto.MealDbMealDto;
import com.smartgrocery.dto.MealDbSearchResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Service
public class MealDbClient {

    private static final Logger log = LoggerFactory.getLogger(MealDbClient.class);

    @Value("${meal-db.base-url}")
    private String baseUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    /** Ensure base URL ends with / so that baseUrl + "search.php" is valid. */
    private String baseUrlNormalized() {
        return baseUrl == null ? "" : (baseUrl.endsWith("/") ? baseUrl : baseUrl + "/");
    }

    public List<MealDbMealDto> searchByName(String name) {
        if (name == null || name.isBlank()) return Collections.emptyList();
        String url = UriComponentsBuilder.fromHttpUrl(baseUrlNormalized() + "search.php")
                .queryParam("s", name.trim())
                .toUriString();
        return fetchMeals(url);
    }

    public List<MealDbMealDto> filterByCategory(String category) {
        if (category == null || category.isBlank()) return Collections.emptyList();
        String url = UriComponentsBuilder.fromHttpUrl(baseUrlNormalized() + "filter.php")
                .queryParam("c", category.trim())
                .toUriString();
        return fetchMeals(url);
    }

    public List<MealDbMealDto> searchByFirstLetter(String letter) {
        if (letter == null || letter.length() != 1) return Collections.emptyList();
        String url = UriComponentsBuilder.fromHttpUrl(baseUrlNormalized() + "search.php")
                .queryParam("f", letter.toLowerCase())
                .toUriString();
        return fetchMeals(url);
    }

    public Optional<MealDbMealDto> lookupById(String id) {
        if (id == null || id.isBlank()) return Optional.empty();
        String url = UriComponentsBuilder.fromHttpUrl(baseUrlNormalized() + "lookup.php")
                .queryParam("i", id)
                .toUriString();
        List<MealDbMealDto> meals = fetchMeals(url);
        return meals.isEmpty() ? Optional.empty() : Optional.of(meals.get(0));
    }

    private List<MealDbMealDto> fetchMeals(String url) {
        try {
            MealDbSearchResponse response = restTemplate.getForObject(url, MealDbSearchResponse.class);
            return response != null && response.getMeals() != null ? response.getMeals() : Collections.emptyList();
        } catch (RestClientException e) {
            log.warn("TheMealDB request failed: {} - {}", url, e.getMessage());
            return Collections.emptyList();
        } catch (Exception e) {
            log.warn("TheMealDB request failed: {} - {}", url, e.getMessage(), e);
            return Collections.emptyList();
        }
    }
}
