
package com.project.customer.service;

import com.project.customer.model.Customer;
import com.project.customer.repository.CustomerRepository;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
public class CustomerService implements CustomerServiceInterface {

    private final CustomerRepository repo;

    public CustomerService(CustomerRepository repo) {
        this.repo = repo;
    }

    /**
     * Mutating operation — keep returning ResponseEntity (not cached).
     */
    @Override
    @CacheEvict(
            value = {"allCustomers", "customerByUsername", "customersSortedByName", "customersSortedByEmail"},
            allEntries = true
    )
    public ResponseEntity<Customer> saveCustomer(String username, Customer customer) {
        if (username == null || username.trim().isEmpty() || customer == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
        customer.setUsername(username);
        Customer savedCustomer = repo.save(customer);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedCustomer);
    }

    /**
     * READ — Cache only the domain object (NOT ResponseEntity).
     */
    @Override
    @Cacheable(value = "customerByUsername", key = "#username", unless = "#result == null")
    public Customer getCustomer(String username) {
        if (username == null || username.trim().isEmpty()) {
            return null;
        }
        Optional<Customer> customer = repo.findTopByUsernameOrderByIdDesc(username);
        return customer.orElse(null);
    }

    /**
     * READ — Cache list; skip caching empty lists.
     */
    @Override
    @Cacheable(value = "allCustomers", unless = "#result == null || #result.isEmpty()")
    public List<Customer> getAllCustomers() {
        return repo.findAll();
    }

    /**
     * READ — Cache list sorted by name; skip caching empty lists.
     */
    @Override
    @Cacheable(value = "customersSortedByName", unless = "#result == null || #result.isEmpty()")
    public List<Customer> getAllCustomersSortedByName() {
        List<Customer> list = repo.findAll();
        list.sort(Comparator.comparing(Customer::getName, Comparator.nullsLast(String::compareToIgnoreCase)));
        return list;
    }

    /**
     * READ — Cache list sorted by email; skip caching empty lists.
     */
    @Override
    @Cacheable(value = "customersSortedByEmail", unless = "#result == null || #result.isEmpty()")
    public List<Customer> getAllCustomersSortedByEmail() {
        List<Customer> list = repo.findAll();
        list.sort(Comparator.comparing(Customer::getEmail, Comparator.nullsLast(String::compareToIgnoreCase)));
        return list;
    }

    /**
     * Mutating operation — keep returning ResponseEntity (not cached).
     */
    @Override
    @CacheEvict(
            value = {"allCustomers", "customerByUsername", "customersSortedByName", "customersSortedByEmail"},
            allEntries = true
    )
    public ResponseEntity<String> deleteCustomer(Long id) {
        if (id == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("ID must not be null.");
        }
        if (!repo.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Customer not found with ID: " + id);
        }
        repo.deleteById(id);
        return ResponseEntity.ok("Customer deleted with ID: " + id);
    }
}
