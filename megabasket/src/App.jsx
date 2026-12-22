import React, { useContext } from "react";
import Navbar from "./Components/Navbar";
import ScrollToTop from "./Components/ScrollToTop";
import { Link, Outlet } from "react-router-dom";
import Footer from "./Components/Footer";
import Newsletter from "./Sections/Newsletter";
import { CartContext } from "./Context/CartContext";
import Modal from "./Components/modals/Modal";
import QtyControl from "./Components/QtyControl";
import { formatMoney, getTotals } from "./Payment/paymentUtils";

const App = () => {
  let { cart, cartCount, removeFromCart, updateQty, showCart, setShowCart } = useContext(CartContext)
  const { subtotal } = getTotals(cart)

  return (
    <>

      {
        showCart && (
          <Modal>
            <article className='w-full min-h-[60vh] bg-[#FFFFFF] '>
              <section className='flex justify-center gap-10 w-full h-fit flex-wrap border-b' >
                {cart.length === 0 && (
                  <p className="py-10">Your cart is empty.</p>
                )}
                {
                  cart.map(product => {
                    return (

                      <section key={product.lineId}
                        className="rounded-2xl border border-[#CCE7D0] my-[15px] py-[10px] px-[12px] w-[25%] min-w-[220px] relative text-xl">
                        <img
                          src={product.img}
                          alt=""
                          width="200px"
                          className="rounded-2xl"
                        />
                        <div className="relative font-bold mt-2">
                          <p className="">{product.name}</p>
                          <h3 className="pt-[7px] font-extrabold">{product.brandName}</h3>
                          {product.size && <p className="pt-[7px] text-base">Size: {product.size}</p>}
                          <p className="pt-[7px] text-[#088178] font-bold">
                            {product.price} × {product.qty}
                          </p>
                          <div className="pt-[10px] pb-[50px] text-base">
                            <QtyControl value={product.qty} onChange={(q) => updateQty(product.lineId, q)} />
                          </div>
                        </div>
                        <button onClick={() => removeFromCart(product.lineId)}
                          className="bg-red-600 text-white cursor-pointer rounded-full absolute px-4 py-2 right-2 bottom-2 font-bold flex items-center"
                        >
                          remove
                        </button>
                      </section>

                    )
                  })
                }
              </section>
              <section className=' p-3 text-xl flex flex-col items-start justify-end gap-6 font-mono'>
                <p>Total Number of products : {cartCount} </p>
                <p>Total Amount : {formatMoney(subtotal)} </p>
                <Link
                  to="/cart"
                  onClick={() => setShowCart(false)}
                  className="text-[#088178] underline text-lg font-sans"
                >
                  View full cart
                </Link>
                {cart.length > 0 && (
                  <Link
                    to="/checkout"
                    onClick={() => setShowCart(false)}
                    className="bg-[#088178] text-white text-center rounded-lg py-3 px-6 text-lg font-sans"
                  >
                    Proceed to Checkout
                  </Link>
                )}
              </section>
            </article>
          </Modal>
        )
      }

      <ScrollToTop />

      <Navbar />

      {/* ------- Child pages----------- */}

      <Outlet />

      {/* ------------------- */}

      <Newsletter />
      <Footer />
    </>
  );
};

export default App;
