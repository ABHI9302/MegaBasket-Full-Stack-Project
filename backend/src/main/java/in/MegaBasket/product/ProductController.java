package in.MegaBasket.product;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductRepository products;

    public ProductController(ProductRepository products) {
        this.products = products;
    }

    // GET /api/products?q=denim
    @GetMapping
    public List<Product> list(@RequestParam(required = false) String q) {
        List<Product> all = products.findAll();
        if (q == null || q.isBlank()) return all;
        String term = q.trim().toLowerCase();
        return all.stream()
                .filter(p -> p.getName().toLowerCase().contains(term)
                          || p.getBrandName().toLowerCase().contains(term))
                .toList();
    }

    @GetMapping("/{id}")
    public Product one(@PathVariable Long id) {
        return products.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }
}
