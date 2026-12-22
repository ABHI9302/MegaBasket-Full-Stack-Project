package in.MegaBasket.order;

import in.MegaBasket.auth.User;
import in.MegaBasket.auth.UserRepository;
import in.MegaBasket.product.Product;
import in.MegaBasket.product.ProductRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private static final BigDecimal SHIPPING_FEE = new BigDecimal("5");

    // ----- request shapes (match what the React Checkout sends) -----
    public record ItemRequest(@NotNull Long productId,
                              @NotNull @Min(1) @Max(10) Integer quantity,
                              String size) {}

    public record ShippingRequest(@NotBlank String fullName, @NotBlank String phone, @NotBlank String address,
                                  @NotBlank String city, @NotBlank String state, @NotBlank String pincode) {}

    public record OrderRequest(@NotEmpty List<@Valid ItemRequest> items,
                               @Valid @NotNull ShippingRequest shipping,
                               @NotBlank String paymentMethod,
                               String transactionId) {}

    // ----- response shapes (match what React PaymentSuccess reads) -----
    public record ItemResponse(Long id, String name, BigDecimal price, int quantity, String size) {}

    public record OrderResponse(String id, List<ItemResponse> items, BigDecimal total, String method,
                                String transactionId, String status, ShippingRequest shipping, String date) {}

    private final OrderRepository orders;
    private final ProductRepository products;
    private final UserRepository users;

    public OrderController(OrderRepository orders, ProductRepository products, UserRepository users) {
        this.orders = orders;
        this.products = products;
        this.users = users;
    }

    @PostMapping
    @Transactional
    public OrderResponse create(@Valid @RequestBody OrderRequest req, Authentication auth) {
        User user = users.findByEmail(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        String method = req.paymentMethod().toLowerCase();
        if (!List.of("card", "upi", "cod").contains(method)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported payment method");
        }

        ShippingRequest s = req.shipping();
        // COD is paid on delivery. For card/UPI, "PAID" is only a demo value:
        // in production set it after verifying the payment with your gateway (Razorpay/Stripe webhook).
        String status = method.equals("cod") ? "PENDING_COD" : "PAID";
        Order order = new Order(user, method, status, req.transactionId(),
                s.fullName(), s.phone(), s.address(), s.city(), s.state(), s.pincode());

        // Prices come from the DATABASE, never from the browser.
        BigDecimal subtotal = BigDecimal.ZERO;
        for (ItemRequest item : req.items()) {
            Product p = products.findById(item.productId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Unknown product " + item.productId()));
            order.addItem(new OrderItem(order, p.getId(), p.getName(), p.getPrice(), item.quantity(), item.size()));
            subtotal = subtotal.add(p.getPrice().multiply(BigDecimal.valueOf(item.quantity())));
        }
        order.setTotal(subtotal.add(SHIPPING_FEE));

        return toResponse(orders.save(order));
    }

    @GetMapping("/mine")
    public List<OrderResponse> mine(Authentication auth) {
        return orders.findByUserEmailOrderByCreatedAtDesc(auth.getName()).stream()
                .map(this::toResponse).toList();
    }

    private OrderResponse toResponse(Order o) {
        return new OrderResponse(
                "ORD" + o.getId(),
                o.getItems().stream().map(i -> new ItemResponse(i.getProductId(), i.getName(), i.getPrice(), i.getQuantity(), i.getSize())).toList(),
                o.getTotal(), o.getMethod(), o.getTransactionId(), o.getStatus(),
                new ShippingRequest(o.getFullName(), o.getPhone(), o.getAddress(), o.getCity(), o.getState(), o.getPincode()),
                o.getCreatedAt().toString());
    }
}
