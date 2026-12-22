import React from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { formatMoney } from "./paymentUtils";

const PaymentSuccess = () => {
  const order = useLocation().state?.order;
  if (!order) return <Navigate to="/shop" replace />;

  return (
    <section className="min-h-[60vh] bg-white flex justify-center items-center px-4 py-16">
      <div className="max-w-lg w-full border border-[#CCE7D0] rounded-2xl p-8 text-center flex flex-col gap-3">
        <div className="mx-auto w-16 h-16 rounded-full bg-[#088178] text-white text-4xl flex items-center justify-center">✓</div>
        <h2 className="text-[30px] font-bold">
          {order.method === "cod" ? "Order placed!" : "Payment successful!"}
        </h2>
        <p className="font-semibold opacity-75">Thank you, {order.shipping.fullName}.</p>
        <div className="text-left bg-[#f7faf8] rounded-xl p-4 font-semibold text-sm flex flex-col gap-1">
          <p>Order ID: <span className="font-extrabold">{order.id}</span></p>
          <p>Transaction: {order.transactionId}</p>
          <p>Items: {order.items.reduce((n, i) => n + (i.quantity || 1), 0)}</p>
          <p>Total: <span className="font-extrabold text-[#088178]">{formatMoney(order.total)}</span></p>
          <p>Deliver to: {order.shipping.address}, {order.shipping.city}, {order.shipping.state} - {order.shipping.pincode}</p>
        </div>
        <Link to="/shop" className="bg-[#088178] text-white font-bold rounded-lg py-3 mt-2">
          Continue shopping
        </Link>
      </div>
    </section>
  );
};

export default PaymentSuccess;
