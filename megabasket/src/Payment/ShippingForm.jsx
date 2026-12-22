import React from "react";
import Field from "./Field";

const ShippingForm = ({ values, errors, onChange }) => (
  <section className="border border-[#CCE7D0] rounded-2xl p-6">
    <h3 className="text-2xl font-bold mb-4">1. Shipping Address</h3>
    <div className="grid sm:grid-cols-2 gap-4">
      <Field label="Full name" name="fullName" value={values.fullName} error={errors.fullName} onChange={onChange} autoComplete="name" />
      <Field label="Phone" name="phone" value={values.phone} error={errors.phone} onChange={onChange} autoComplete="tel" inputMode="tel" />
      <div className="sm:col-span-2">
        <Field label="Address" name="address" value={values.address} error={errors.address} onChange={onChange} autoComplete="street-address" />
      </div>
      <Field label="City" name="city" value={values.city} error={errors.city} onChange={onChange} autoComplete="address-level2" />
      <Field label="State" name="state" value={values.state} error={errors.state} onChange={onChange} autoComplete="address-level1" />
      <Field label="PIN code" name="pincode" value={values.pincode} error={errors.pincode} onChange={onChange} autoComplete="postal-code" inputMode="numeric" />
    </div>
  </section>
);

export default ShippingForm;
