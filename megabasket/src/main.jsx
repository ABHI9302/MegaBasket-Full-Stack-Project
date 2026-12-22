import ReactDOM from "react-dom/client";
import "./index.css";
import Router from "./Router";
import MainContext from "./Context/MainContext";
import SetBackgroundContext from "./Context/SetBackgroundContext";
import { CartProvider } from "./Context/CartContext";
import { AuthProvider } from "./Context/AuthContext";

ReactDOM.createRoot(document.getElementById("root")).render(
    <MainContext>
        <AuthProvider>
            <CartProvider>
                <SetBackgroundContext>
                    <Router />
                </SetBackgroundContext>
            </CartProvider>
        </AuthProvider>
    </MainContext>
);
