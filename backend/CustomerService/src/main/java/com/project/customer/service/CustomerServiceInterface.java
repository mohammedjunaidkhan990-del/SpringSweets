package com.project.customer.service;

import com.project.customer.model.Customer;
import org.springframework.http.ResponseEntity;
import java.util.List;

public interface CustomerServiceInterface {
    ResponseEntity<Customer> saveCustomer(String username, Customer customer);
   Customer getCustomer(String username);
    List<Customer> getAllCustomers();
    List<Customer> getAllCustomersSortedByName();
    List<Customer> getAllCustomersSortedByEmail();
    ResponseEntity<String> deleteCustomer(Long id);
}
