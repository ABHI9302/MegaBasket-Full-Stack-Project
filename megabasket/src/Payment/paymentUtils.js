// Helpers for the checkout / payment flow.
// IMPORTANT: card details are only validated in the browser and are NEVER stored.
// To take real money, plug a gateway (Razorpay, Stripe, PayU...) into processPayment().

// Change this one line to use another currency symbol everywhere.
export const CURRENCY = "₹";
export const formatMoney = (amount) => `${CURRENCY}${amount}`;

export const parsePrice = (price) => Number(String(price).replace(/[^0-9.]/g, "")) || 0;

export const SHIPPING_FEE = 5;

export const getTotals = (cart) => {
  const subtotal = cart.reduce((acc, item) => acc + parsePrice(item.price) * (item.qty || 1), 0);
  const shipping = cart.length ? SHIPPING_FEE : 0;
  return { subtotal, shipping, total: subtotal + shipping };
};

export const formatCardNumber = (value) =>
  value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();

export const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

// Luhn checksum
export const isValidCardNumber = (value) => {
  const digits = value.replace(/\s/g, "");
  if (!/^\d{13,16}$/.test(digits)) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
};

export const isValidExpiry = (value) => {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  // card is valid through the last day of the expiry month
  return new Date(year, month, 0, 23, 59, 59) >= now;
};

export const isValidUpi = (value) => /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(value.trim());

export const validateShipping = (s) => {
  const errors = {};
  if (!s.fullName.trim()) errors.fullName = "Full name is required";
  if (!/^\+?\d{10,13}$/.test(s.phone.replace(/[\s-]/g, ""))) errors.phone = "Enter a valid phone number";
  if (!s.address.trim()) errors.address = "Address is required";
  if (!s.city.trim()) errors.city = "City is required";
  if (!s.state.trim()) errors.state = "State is required";
  if (!/^\d{5,6}$/.test(s.pincode.trim())) errors.pincode = "Enter a valid PIN code";
  return errors;
};

export const validatePayment = (method, p) => {
  const errors = {};
  if (method === "card") {
    if (!p.cardName.trim()) errors.cardName = "Name on card is required";
    if (!isValidCardNumber(p.cardNumber)) errors.cardNumber = "Enter a valid card number";
    if (!isValidExpiry(p.expiry)) errors.expiry = "Enter a valid expiry (MM/YY)";
    if (!/^\d{3,4}$/.test(p.cvv)) errors.cvv = "Enter a valid CVV";
  }
  if (method === "upi" && !isValidUpi(p.upiId)) {
    errors.upiId = "Enter a valid UPI ID (e.g. name@bank)";
  }
  return errors;
};

// ---- Demo payment processor (replace with a real gateway call) ----
export const processPayment = ({ method, amount }) =>
  new Promise((resolve) => {
    setTimeout(
      () =>
        resolve({
          success: true,
          method,
          amount,
          transactionId: `TXN${Date.now()}`,
        }),
      1500
    );
  });

// ---- Orders (saved in localStorage for this demo) ----
const ORDERS_KEY = "cfh_orders";

export const getOrders = () => {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
  } catch {
    return [];
  }
};

export const saveOrder = (order) => {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...getOrders()]));
  } catch {
    /* storage unavailable */
  }
};
