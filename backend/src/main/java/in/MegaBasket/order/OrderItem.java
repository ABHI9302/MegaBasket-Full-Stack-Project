package in.MegaBasket.order;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private Order order;

    private Long productId;
    private String name;
    private BigDecimal price; // price at the time of purchase
    private int quantity;
    private String size;

    protected OrderItem() {}

    public OrderItem(Order order, Long productId, String name, BigDecimal price, int quantity, String size) {
        this.order = order;
        this.productId = productId;
        this.name = name;
        this.price = price;
        this.quantity = quantity;
        this.size = size;
    }

    public Long getProductId() { return productId; }
    public String getName() { return name; }
    public BigDecimal getPrice() { return price; }
    public int getQuantity() { return quantity; }
    public String getSize() { return size; }
}
