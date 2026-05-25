package com.project.payment.feign;

import com.project.payment.dto.CartDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "CARTSERVICE")
public interface CartClient {
    @GetMapping("/user/{username}")
    CartDTO getCartByUsername(@PathVariable("username") String username);
    
    @DeleteMapping("/user/clear/{username}")
    void clearCart(@PathVariable("username") String username);
}
