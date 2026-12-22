import React from "react";
import Field from "./Field";
import { formatCardNumber, formatExpiry } from "./paymentUtils";

const METHODS = [
  { id: "card", label: "Credit / Debit Card" },
  { id: "upi", label: "UPI" },
  { id: "cod", label: "Cash on Delivery" },
];

const PaymentMethods = ({ method, setMethod, values, errors, setValues }) => {
  const onChange = (e) => {
    let { name, value } = e.target;
    if (name === "cardNumber") value = formatCardNumber(value);
    if (name === "expiry") value = formatExpiry(value);
    if (name === "cvv") value = value.replace(/\D/g, "").slice(0, 4);
    setValues({ ...values, [name]: value });
  };

  return (
    <section className="border border-[#CCE7D0] rounded-2xl p-6">
      <h3 className="text-2xl font-bold mb-4">2. Payment Method</h3>

      <div role="radiogroup" className="flex flex-wrap gap-3 mb-5">
        {METHODS.map((m) => (
          <label
            key={m.id}
            className={`cursor-pointer rounded-full px-4 py-2 font-bold text-sm border ${
              method === m.id ? "bg-[#088178] text-white border-[#088178]" : "bg-[#e3e6f3] border-transparent"
            }`}
          >
            <input
              type="radio"
              name="method"
              value={m.id}
              checked={method === m.id}
              onChange={() => setMethod(m.id)}
              className="sr-only"
            />
            {m.label}
          </label>
        ))}
      </div>

      {method === "card" && (
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Field label="Name on card" name="cardName" value={values.cardName} error={errors.cardName} onChange={onChange} autoComplete="cc-name" />
          </div>
          <div className="sm:col-span-2">
            <Field label="Card number" name="cardNumber" value={values.cardNumber} error={errors.cardNumber} onChange={onChange} autoComplete="cc-number" inputMode="numeric" placeholder="1234 5678 9012 3456" />
          </div>
          <Field label="Expiry (MM/YY)" name="expiry" value={values.expiry} error={errors.expiry} onChange={onChange} autoComplete="cc-exp" inputMode="numeric" placeholder="MM/YY" />
          <Field label="CVV" name="cvv" type="password" value={values.cvv} error={errors.cvv} onChange={onChange} autoComplete="cc-csc" inputMode="numeric" />
          <p className="sm:col-span-2 text-xs font-semibold opacity-70">
            Demo mode: no real payment is taken and card details are never saved.
          </p>
        </div>
      )}

      {method === "upi" && (
        <Field label="UPI ID" name="upiId" value={values.upiId} error={errors.upiId} onChange={onChange} placeholder="name@bank" />
      )}

      {method === "cod" && (
        <p className="font-semibold">Pay in cash when your order is delivered.</p>
      )}
    </section>
  );
};

export default PaymentMethods;
