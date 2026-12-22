import React from "react";
import { formatMoney, getTotals, parsePrice } from "./paymentUtils";

const OrderSummary = ({ cart }) => {
  const { subtotal, shipping, total } = getTotals(cart);
  return (
    <aside className="border border-[#CCE7D0] rounded-2xl p-6 h-fit bg-[#f7faf8]">
      <h3 className="text-2xl font-bold mb-4">Order Summary</h3>
      <ul className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
        {cart.map((item, i) => (
          <li key={item.lineId || i} className="flex items-center gap-3">
            <img src={item.img} alt="" className="w-14 h-14 object-cover rounded-lg" />
            <span className="flex-1 text-sm font-bold">
              {item.name}
              <span className="block font-semibold opacity-70">
                {item.size ? `Size ${item.size} · ` : ""}Qty {item.qty}
              </span>
            </span>
            <span className="font-bold text-[#088178]">{formatMoney(parsePrice(item.price) * item.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="border-t mt-4 pt-4 flex flex-col gap-2 font-semibold">
        <p className="flex justify-between"><span>Subtotal</span><span>{formatMoney(subtotal)}</span></p>
        <p className="flex justify-between"><span>Shipping</span><span>{formatMoney(shipping)}</span></p>
        <p className="flex justify-between text-xl font-extrabold border-t pt-3 mt-1">
          <span>Total</span><span>{formatMoney(total)}</span>
        </p>
      </div>
    </aside>
  );
};

export default OrderSummary;
