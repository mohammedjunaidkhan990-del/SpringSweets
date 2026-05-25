package com.project.cart.feign;

import com.project.cart.exception.ProductNotFoundException;
import feign.Response;
import feign.codec.ErrorDecoder;
import org.springframework.stereotype.Component;

@Component
public class FeignErrorDecoder implements ErrorDecoder {

    private final ErrorDecoder defaultDecoder = new Default();

    @Override
    public Exception decode(String methodKey, Response response) {
        if (response.status() == 404 && methodKey.contains("getProductByName")) {
            return new ProductNotFoundException("Product not found");
        }
        return defaultDecoder.decode(methodKey, response);
    }
}
