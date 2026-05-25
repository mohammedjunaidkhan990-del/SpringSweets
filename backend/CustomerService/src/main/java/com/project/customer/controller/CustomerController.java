
package com.project.customer.controller;

import com.project.customer.model.Customer;
import com.project.customer.service.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Customer Controller", description = "Manage customer-related operations")
public class CustomerController {

    private final CustomerService service;

    public CustomerController(CustomerService service) {
        this.service = service;
    }

    @Operation(summary = "Add a new customer for given username")
    @PostMapping("/user/add/{username}")
    public ResponseEntity<Customer> save(@PathVariable String username, @RequestBody Customer customer) {
        return service.saveCustomer(username, customer);
    }

    @Operation(summary = "Get a customer by username")
    @GetMapping("/user/get/{username}")
    public ResponseEntity<Customer> get(@PathVariable String username) {
        if (username == null || username.trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
        Customer c = service.getCustomer(username);
        if (c == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        return ResponseEntity.ok(c);
    }

    @Operation(summary = "Get all customers sorted by name")
    @GetMapping("/admin/sortbyname")
    public ResponseEntity<List<Customer>> getCustomersSortedByName() {
        List<Customer> list = service.getAllCustomersSortedByName();
        if (list == null || list.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        }
        return ResponseEntity.ok(list);
    }

    @Operation(summary = "Get all customers sorted by email")
    @GetMapping("/admin/sortbyemail")
    public ResponseEntity<List<Customer>> getCustomersSortedByEmail() {
        List<Customer> list = service.getAllCustomersSortedByEmail();
        if (list == null || list.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        }
        return ResponseEntity.ok(list);
    }

    @Operation(summary = "Get all customers")
    @GetMapping("/admin/all")
    public ResponseEntity<List<Customer>> getAllCustomers() {
        List<Customer> list = service.getAllCustomers();
        if (list == null || list.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        }
        return ResponseEntity.ok(list);
    }

    @Operation(summary = "Delete a customer by ID")
    @DeleteMapping("/admin/delete/{id}")
    public ResponseEntity<String> deleteCustomer(@PathVariable Long id) {
        return service.deleteCustomer(id);
    }
}
