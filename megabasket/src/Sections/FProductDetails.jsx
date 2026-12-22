import React, { useContext, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { main } from "../Context/MainContext";
import { CartContext } from "../Context/CartContext";
import QtyControl from "../Components/QtyControl";

const SIZES = ["S", "M", "L", "XL", "2XL", "3XL"];

const FProductDetails = () => {
  const { Products } = useContext(main);
  const { addToCart } = useContext(CartContext);
  const { id } = useParams();

  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  const product = Products.find((p) => String(p.id) === id);

  if (!product) {
    return (
      <section className="min-h-[50vh] flex flex-col items-center justify-center gap-4 bg-white">
        <p className="text-2xl font-bold">Product not found.</p>
        <Link to="/shop" className="bg-[#088178] text-white font-bold rounded-lg px-6 py-3">
          Back to shop
        </Link>
      </section>
    );
  }

  const handleAdd = () => {
    if (!size) {
      setError("Please select a size");
      setAdded(false);
      return;
    }
    setError("");
    addToCart(product, qty, size);
    setAdded(true);
  };

  return (
    <section className="shop-card w-full relative bg-white pt-[20px] px-6 md:px-[80px] pb-10">
      <div className="shop-item w-[100%] flex flex-wrap gap-y-8">
        <div className="shop-item-01 w-full md:w-[41%] relative md:mr-[50px]">
          <img src={product.img} alt={product.name} className="w-[100%]" />
        </div>

        <div className="shop-item-01 w-full md:w-[48%] pt-[20px]">
          <p className="font-bold text-[12px]">Home/T-shirt</p>
          <h3 className="item-name font-bold text-[20px] pt-[40px] pb-[20px]">{product.name}</h3>
          <h2 className="text-[26px] leading-[3.4rem] font-extrabold">{product.price}</h2>

          <label className="block mb-[10px]">
            <span className="sr-only">Select size</span>
            <select
              value={size}
              onChange={(e) => {
                setSize(e.target.value);
                setError("");
                setAdded(false);
              }}
              aria-invalid={!!error}
              className={`border px-[10px] py-[5px] text-[13px] font-bold rounded-md block bg-gray-300 ${
                error ? "border-red-500" : "border-gray-400"
              }`}
            >
              <option value="">Select Size</option>
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          {error && (
            <p role="alert" className="text-red-600 text-sm font-semibold mb-2">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-6 mt-2">
            <QtyControl value={qty} onChange={(v) => { setQty(v); setAdded(false); }} />
            <button
              type="button"
              onClick={handleAdd}
              className="rounded-lg font-bold text-white bg-[#088178] py-[12px] px-[30px] text-[1.2rem] cursor-pointer"
            >
              Add to cart
            </button>
          </div>

          {added && (
            <p role="status" className="mt-4 font-bold text-[#088178]">
              ✓ Added {qty} × {product.name} (size {size}) to your cart.{" "}
              <Link to="/cart" className="underline">View cart</Link>
            </p>
          )}

          <p className="item-product text-[20px] font-bold pt-[40px] pb-[20px] text-[#222]">Product Details</p>
          <span className="item-detail font-bold leading-[1.5rem] text-[15px]">
            Introducing our latest fashion masterpiece, the "Vibrant Spring" shirt! Embrace the captivating allure of
            nature's most mesmerizing phenomenon with this truly enchanting garment. Let it be a symbol of your
            adventurous spirit and your love for the extraordinary. Dare to be different and illuminate every room you
            enter with your unique sense of style. Crafted with meticulous attention to detail, this shirt showcases an
            exquisite blend of style and comfort. The fabric, a luxurious blend of soft cotton and breathable
            polyester, drapes effortlessly against your skin, providing a soothing touch and ensuring all-day comfort.
          </span>
        </div>
      </div>
    </section>
  );
};

export default FProductDetails;
