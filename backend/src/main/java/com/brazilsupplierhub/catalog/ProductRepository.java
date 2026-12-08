package com.brazilsupplierhub.catalog;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, UUID> {
    @Query("select p from Product p join fetch p.company c where p.status = 'PUBLISHED' and c.status = 'ACTIVE' order by p.name")
    List<Product> findPublicProducts();
    @Query("select p from Product p join fetch p.company c where p.id = :id and p.status = 'PUBLISHED' and c.status = 'ACTIVE'")
    java.util.Optional<Product> findPublicById(UUID id);
}
