package com.example.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.backend.model.Shape;

public interface ShapeRepository extends JpaRepository<Shape, Long> {
    
}
