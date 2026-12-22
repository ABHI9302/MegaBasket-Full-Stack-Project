import React, { useContext } from 'react'
import { createPortal } from 'react-dom'
import { CartContext } from '../../Context/CartContext'

const Modal = ({ children }) => {
    let { setShowCart } = useContext(CartContext)
    return createPortal(
        <article className='modal-overlay w-full min-h-screen bg-black/60 absolute z-50 inset-0 flex justify-center items-center' >
           
            <button
                onClick={() => setShowCart(false)}
                className='absolute top-2 right-3 font-extrabold text-6xl p-5 rounded-full cursor-pointer bg-slate-700'
            >❌</button>

            <section className='modal min-w-1/2 min-h-1/2 border bg-sky-100 rounded-2xl font-bold text-3xl p-6  max-w-[80%] max-h-[90vh] overflow-y-scroll '>
                {children}
            </section>
        </article>,
        document.getElementById("modal-root")
    )
}

export default Modal