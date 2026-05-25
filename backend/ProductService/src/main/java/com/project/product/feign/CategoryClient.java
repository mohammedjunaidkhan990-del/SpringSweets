package com.project.product.feign;

import com.project.product.model.CategoryEntityDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "CATEGORYSERVICE")
public interface CategoryClient {


    @GetMapping("/by-name/{name}")
    CategoryEntityDTO getCategoryByName(@PathVariable("name") String name);
    @GetMapping("/allcategory")
    List<CategoryEntityDTO> getAllCategories();
}
