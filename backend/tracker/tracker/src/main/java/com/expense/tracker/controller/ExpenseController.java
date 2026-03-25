package com.expense.tracker.controller;

import com.expense.tracker.model.Expense;
import com.expense.tracker.service.ExpenseService;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import java.util.HashMap;
import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService service;

    public ExpenseController(ExpenseService service) {
        this.service = service;
    }

    @GetMapping
    public List<Expense> getAll() {
        return service.getAll();
    }

    @PostMapping
    public Expense addExpense(@RequestBody Expense expense) {
        return service.save(expense);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
    @GetMapping("/test")
public String test() {
    return "Working";
}
@GetMapping("/summary")
public Map<String, Object> getSummary() {

    List<Expense> expenses = service.getAll();

    double total = expenses.stream()
            .mapToDouble(Expense::getAmount)
            .sum();

    Map<String, Double> categoryTotals = new HashMap<>();

    for (Expense e : expenses) {
        categoryTotals.put(
                e.getCategory(),
                categoryTotals.getOrDefault(e.getCategory(), 0.0) + e.getAmount()
        );
    }

    String topCategory = categoryTotals.entrySet()
            .stream()
            .max(Map.Entry.comparingByValue())
            .map(Map.Entry::getKey)
            .orElse("None");

    // AI-like message
    String insight;

    if (total == 0) {
        insight = "No expenses yet";
    } else if (total > 5000) {
        insight = "High spending this month ⚠️";
    } else {
        insight = "Spending looks normal 👍";
    }

    Map<String, Object> result = new HashMap<>();
    result.put("total", total);
    result.put("topCategory", topCategory);
    result.put("insight", insight);

    return result;
}
}