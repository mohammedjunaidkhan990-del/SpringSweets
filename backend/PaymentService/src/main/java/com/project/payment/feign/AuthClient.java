package com.project.payment.feign;


import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "AUTHSERVICE")
public interface AuthClient {

    @GetMapping("/users/exists/{username}")
    Boolean userExists(@PathVariable("username") String username);

}
