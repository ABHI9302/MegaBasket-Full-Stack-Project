package in.MegaBasket.product;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String brandName;

    @Column(nullable = false)
    private BigDecimal price;

    protected Product() {}

    public Product(String name, String brandName, BigDecimal price) {
        this.name = name;
        this.brandName = brandName;
        this.price = price;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getBrandName() { return brandName; }
    public BigDecimal getPrice() { return price; }
}
