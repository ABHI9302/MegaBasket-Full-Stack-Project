package in.MegaBasket.product;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/**
 * Inserts the same 16 products the React app uses.
 * Order matters: the database gives them ids 1..16, which match the ids in MainContext.jsx.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository products;

    public DataSeeder(ProductRepository products) {
        this.products = products;
    }

    @Override
    public void run(String... args) {
        if (products.count() > 0) return;
        products.saveAll(List.of(
                new Product("Modern Printed Shirt", "Adidas", new BigDecimal("780")),
                new Product("Flower Printed Shirt", "Adidas", new BigDecimal("800")),
                new Product("Red Flower Half Sleeves Classic Shirt", "Adidas", new BigDecimal("850")),
                new Product("Minimal Print White Shirt", "Adidas", new BigDecimal("900")),
                new Product("Classic Print Shirt", "Adidas", new BigDecimal("780")),
                new Product("Zen-G ,Overlay Classic Shirt", "Adidas", new BigDecimal("1200")),
                new Product("aesthetic Old Money Edition", "Adidas", new BigDecimal("608")),
                new Product("Classic Print ---", "Adidas", new BigDecimal("620")),
                new Product("Plain Shirt", "Adidas", new BigDecimal("728")),
                new Product("Plain Texture Shirt", "Adidas", new BigDecimal("900")),
                new Product("White Cotton Shirt", "Adidas", new BigDecimal("620")),
                new Product("Half sleeves Printed Shirt", "Adidas", new BigDecimal("720")),
                new Product("Simple Denim Shirt", "Adidas", new BigDecimal("648")),
                new Product("Classic Short", "Adidas", new BigDecimal("1405")),
                new Product("Modern Double Pocket Shirt", "Adidas", new BigDecimal("830")),
                new Product("Half Sleeves Shirt", "Adidas", new BigDecimal("718"))
        ));
    }
}
