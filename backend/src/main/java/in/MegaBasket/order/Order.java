package in.MegaBasket.order;

import in.MegaBasket.auth.User;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private User user;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
    private List<OrderItem> items = new ArrayList<>();

    private BigDecimal total;
    private String method;
    private String status;
    private String transactionId;
    private Instant createdAt = Instant.now();

    private String fullName;
    private String phone;
    private String address;
    private String city;
    private String state;
    private String pincode;

    protected Order() {}

    public Order(User user, String method, String status, String transactionId,
                 String fullName, String phone, String address, String city, String state, String pincode) {
        this.user = user;
        this.method = method;
        this.status = status;
        this.transactionId = transactionId;
        this.fullName = fullName;
        this.phone = phone;
        this.address = address;
        this.city = city;
        this.state = state;
        this.pincode = pincode;
    }

    public void addItem(OrderItem item) { items.add(item); }
    public void setTotal(BigDecimal total) { this.total = total; }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public List<OrderItem> getItems() { return items; }
    public BigDecimal getTotal() { return total; }
    public String getMethod() { return method; }
    public String getStatus() { return status; }
    public String getTransactionId() { return transactionId; }
    public Instant getCreatedAt() { return createdAt; }
    public String getFullName() { return fullName; }
    public String getPhone() { return phone; }
    public String getAddress() { return address; }
    public String getCity() { return city; }
    public String getState() { return state; }
    public String getPincode() { return pincode; }
}
