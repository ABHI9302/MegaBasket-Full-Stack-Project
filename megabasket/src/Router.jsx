import React from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App'
import Home from './Pages/Home'
import Contact from './Pages/Contact'
import Shop from './Pages/Shop'
import Blog from './Pages/Blog'
import About from './Pages/About'
import FProductDetails from './Sections/FProductDetails'
import Cart from './Components/Cart'
import Login from './Pages/Login'
import Register from './Pages/Register'
import Checkout from './Payment/Checkout'
import PaymentSuccess from './Payment/PaymentSuccess'
import ProtectedRoute from './Components/ProtectedRoute'

let allRouters = createBrowserRouter([
    {
        path: '/',
        element: <App />,
        children: [
            {
                path: "/",
                element: <Home />
            },
            {
                path: "/shop",
                element: <Shop />
            },
            {
                path: ":id",
                element: <FProductDetails />
            },
            {
                path: "/blog",
                element: <Blog />
            },
            {
                path: "/about",
                element: <About />

            },
            {
                path: "/contact",
                element: <Contact />
            },
            {
                path: "/cart",
                element: <Cart />
            },
            {
                path: "/login",
                element: <Login />
            },
            {
                path: "/register",
                element: <Register />
            },
            {
                path: "/checkout",
                element: <ProtectedRoute><Checkout /></ProtectedRoute>
            },
            {
                path: "/payment-success",
                element: <ProtectedRoute><PaymentSuccess /></ProtectedRoute>
            },
        ]
    }
])

const Router = () => <RouterProvider router={allRouters} />


export default Router