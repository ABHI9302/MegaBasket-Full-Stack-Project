import React from "react";

const Field = ({ label, name, value, error, onChange, type = "text", ...rest }) => (
  <label className="font-bold text-sm block">
    {label}
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      aria-invalid={!!error}
      className={`mt-1 w-full border rounded-lg px-3 py-2 font-normal outline-[#088178] ${
        error ? "border-red-500" : "border-gray-300"
      }`}
      {...rest}
    />
    {error && <span className="text-red-600 text-xs font-semibold">{error}</span>}
  </label>
);

export default Field;
