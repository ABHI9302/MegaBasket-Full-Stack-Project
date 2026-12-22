import React from "react";

const QtyControl = ({ value, onChange, min = 1, max = 10 }) => (
  <div className="inline-flex items-center gap-1">
    <button
      type="button"
      onClick={() => onChange(Math.max(min, value - 1))}
      disabled={value <= min}
      aria-label="Decrease quantity"
      className="bg-zinc-200 drop-shadow-lg h-[40px] w-10 cursor-pointer disabled:opacity-40"
    >
      -
    </button>
    <span className="w-8 text-center font-bold" aria-live="polite" data-testid="qty-value">
      {value}
    </span>
    <button
      type="button"
      onClick={() => onChange(Math.min(max, value + 1))}
      disabled={value >= max}
      aria-label="Increase quantity"
      className="bg-zinc-200 drop-shadow-lg h-[40px] w-10 cursor-pointer disabled:opacity-40"
    >
      +
    </button>
  </div>
);

export default QtyControl;
