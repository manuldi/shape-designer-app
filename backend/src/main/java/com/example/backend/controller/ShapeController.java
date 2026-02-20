package com.example.backend.controller;

import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import java.util.List;
import com.example.backend.model.Shape;
import com.example.backend.repository.ShapeRepository;

@RestController
@RequestMapping("/api/shapes")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class ShapeController {

    private final ShapeRepository repository;

    @PostMapping
    public Shape createShape(@RequestBody Shape shape) {
        return repository.save(shape);
    }

    @GetMapping
    public List<Shape> getAllShapes() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public Shape getShape(@PathVariable Long id) {
        return repository.findById(id).orElseThrow();
    }

    @PutMapping("/{id}")
    public Shape updateShape(@PathVariable Long id, @RequestBody Shape shape) {
        Shape existing = repository.findById(id).orElseThrow();
        existing.setName(shape.getName());
        existing.setType(shape.getType());
        existing.setDimensionData(shape.getDimensionData());
        return repository.save(existing);
    }

    @DeleteMapping("/{id}")
    public void deleteShape(@PathVariable Long id) {
        repository.deleteById(id);
    }
}
