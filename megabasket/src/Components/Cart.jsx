import React, { useContext } from 'react'
import { Link } from 'react-router-dom'
import { CartContext } from '../Context/CartContext'
import QtyControl from './QtyControl'
import { formatMoney, getTotals } from '../Payment/paymentUtils'

const Cart = () => {
    let { cart, cartCount, removeFromCart, updateQty } = useContext(CartContext)
    const { subtotal } = getTotals(cart)

    return (
        <article className='w-full min-h-[60vh] bg-[#FFFFFF] flex flex-col lg:flex-row'>
            <section className='flex flex-wrap gap-10 w-full lg:w-[70%] p-6 content-start'>
                {cart.length === 0 && (
                    <p className='text-2xl font-bold'>Your cart is empty.</p>
                )}
                {
                    cart.map(product => {
                        return (
                            <section key={product.lineId}
                                className="rounded-2xl border border-[#CCE7D0] my-[15px] py-[10px] px-[12px] relative">
                                <img
                                    src={product.img}
                                    alt=""
                                    width="283px"
                                    className="rounded-2xl"
                                />
                                <div className="relative font-bold mt-2">
                                    <p className="">{product.name}</p>
                                    <h3 className="pt-[7px] font-extrabold">{product.brandName}</h3>
                                    {product.size && <p className="pt-[7px]">Size: {product.size}</p>}
                                    <p className="pt-[7px] text-[#088178] font-bold">
                                        {product.price} × {product.qty}
                                    </p>
                                    <div className="pt-[10px] pb-[50px]">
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
            <section className='w-full lg:w-[30%] lg:border-l p-3 text-2xl flex flex-col gap-6 font-mono'>
                <p>Total Number of products : {cartCount} </p>
                <p>Total Amount : {formatMoney(subtotal)} </p>
                {cart.length > 0 ? (
                    <Link to="/checkout" className="bg-[#088178] text-white text-center rounded-lg py-3 font-sans font-bold">
                        Proceed to Checkout
                    </Link>
                ) : (
                    <Link to="/shop" className="text-[#088178] underline font-sans font-bold">Your cart is empty - go shopping</Link>
                )}
            </section>
        </article>
    )
}

export default Cart
