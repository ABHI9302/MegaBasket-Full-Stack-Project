import React, { useContext, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CartContext } from "../Context/CartContext";
import { AuthContext } from "../Context/AuthContext";
import ShippingForm from "./ShippingForm";
import PaymentMethods from "./PaymentMethods";
import OrderSummary from "./OrderSummary";
import { api, USE_BACKEND } from "../api/client";
import { formatMoney, getTotals, processPayment, saveOrder, validatePayment, validateShipping } from "./paymentUtils";

const Checkout = () => {
  const { cart, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    fullName: user?.name || "", phone: "", address: "", city: "", state: "", pincode: "",
  });
  const [method, setMethod] = useState("card");
  const [payment, setPayment] = useState({ cardName: "", cardNumber: "", expiry: "", cvv: "", upiId: "" });
  const [errors, setErrors] = useState({});
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");

  // Stay on the page after a successful order (cart is cleared before navigating)
  if (cart.length === 0 && !paying) {
    return (
      <section className="min-h-[50vh] flex flex-col items-center justify-center gap-4 bg-white">
        <p className="text-2xl font-bold">Your cart is empty.</p>
        <Link to="/shop" className="bg-[#088178] text-white font-bold rounded-lg px-6 py-3">
          Continue shopping
        </Link>
      </section>
    );
  }
  if (!user) return <Navigate to="/login" state={{ from: "/checkout" }} replace />;

  const onShippingChange = (e) => setShipping({ ...shipping, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setPayError("");
    const allErrors = { ...validateShipping(shipping), ...validatePayment(method, payment) };
    setErrors(allErrors);
    if (Object.keys(allErrors).length) return;

    setPaying(true);
    try {
      const { total } = getTotals(cart);
      const result = await processPayment({ method, amount: total });
      if (!result.success) throw new Error("Payment failed. Please try again.");

      let order;
      if (USE_BACKEND) {
        // Backend recalculates the total from its own prices (never trust the browser)
        order = await api("/api/orders", {
          method: "POST",
          body: {
            items: cart.map((item) => ({ productId: item.id, quantity: item.qty, size: item.size || null })),
            shipping,
            paymentMethod: method,
            transactionId: result.transactionId,
          },
        });
      } else {
        order = {
          id: `ORD${Date.now()}`,
          userId: user.id,
          items: cart.map(({ id, name, price, img, qty, size }) => ({ id, name, price, img, quantity: qty, size })),
          total,
          method,
          transactionId: result.transactionId,
          shipping,
          status: method === "cod" ? "Pending (COD)" : "Paid",
          date: new Date().toISOString(),
        };
        saveOrder(order); // card details are intentionally NOT included
      }
      clearCart();
      navigate("/payment-success", { state: { order }, replace: true });
    } catch (err) {
      setPayError(err.message);
      setPaying(false);
    }
  };

  const { total } = getTotals(cart);

  return (
    <section className="bg-white px-6 md:px-20 py-12">
      <h2 className="text-[36px] font-bold mb-8">Checkout</h2>
      <form onSubmit={onSubmit} noValidate className="grid lg:grid-cols-[1fr_380px] gap-8">
        <div className="flex flex-col gap-6">
          <ShippingForm values={shipping} errors={errors} onChange={onShippingChange} />
          <PaymentMethods
            method={method}
            setMethod={setMethod}
            values={payment}
            errors={errors}
            setValues={setPayment}
          />
          {payError && (
            <p role="alert" className="text-red-600 font-semibold bg-red-50 rounded-lg px-3 py-2">{payError}</p>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <OrderSummary cart={cart} />
          <button
            type="submit"
            disabled={paying}
            className="bg-[#088178] text-white font-bold text-lg rounded-lg py-3 cursor-pointer disabled:opacity-60"
          >
            {paying ? "Processing..." : method === "cod" ? "Place Order" : `Pay ${formatMoney(total)}`}
          </button>
        </div>
      </form>
    </section>
  );
};

export default Checkout;
