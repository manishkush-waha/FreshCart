package com.grocery.app.product.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.grocery.app.category.entity.Category;
import com.grocery.app.product.entity.Product;
import org.springframework.data.domain.Pageable;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    List<Product> findTop10ByCategoryAndIdNot(Category category, Long id);

    @Query("""
            select oi2.product
            from CustomerOrder o
            join o.items oi1
            join o.items oi2
            where oi1.product.id = :productId
              and oi2.product.id <> :productId
            group by oi2.product
            order by sum(oi2.quantity) desc
            """)
    List<Product> findFrequentlyBoughtTogether(@Param("productId") Long productId, Pageable pageable);
}
