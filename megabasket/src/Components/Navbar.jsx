import React, { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import logo from "/assets/home-page/logo.png";
import menu from "/assets/home-page/menu.png";
import { CartContext } from "../Context/CartContext";
import { AuthContext } from "../Context/AuthContext";
import SearchBar from "./SearchBar";

const CartIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="9" cy="20" r="1.5" />
    <circle cx="18" cy="20" r="1.5" />
    <path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8h9.3a1 1 0 0 0 1-.8L21 7H6" />
  </svg>
);

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { cartCount, setShowCart } = useContext(CartContext);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate("/");
  };

  const links = [
    { to: "/", label: "Home" },
    { to: "/shop", label: "Shop" },
    { to: "/blog", label: "Blog" },
    { to: "/about", label: "About" },
    { to: "/contact", label: "Contact" },
  ];

  return (
   <header className="nav-div w-full shadow-sm sticky top-0 z-50 bg-[#e3e6f3] px-4 sm:px-8 xl:px-16 py-4 xl:py-5">
  <nav className="relative flex items-center justify-between gap-4">

    <Link to="/" onClick={close} className="shrink-0">
      <img
        src={logo}
        alt="Cara Fashion Hub"
        className="h-18
         w-auto object-contain"
      />
    </Link>

        {/* Right side on mobile: cart + hamburger */}
        <div className="flex items-center gap-4 xl:hidden ml-auto">
          <CartButton count={cartCount} onClick={() => { close(); setShowCart(true); }} />
          <button onClick={() => setOpen((p) => !p)} aria-label="Toggle menu" aria-expanded={open} className="cursor-pointer">
            <img src={menu} alt="" className="w-10 h-8" />
          </button>
        </div>

        {/* Menu: dropdown panel on small screens, one row on xl+ */}
        <div
          className={`${open ? "flex" : "hidden"} xl:flex flex-col xl:flex-row items-stretch xl:items-center
            absolute xl:static top-full left-0 right-0 mt-4 xl:mt-0 xl:flex-1 xl:justify-end
            bg-[#e3e6f3] xl:bg-transparent shadow-md xl:shadow-none rounded-b-xl xl:rounded-none
            p-5 xl:p-0 gap-4 xl:gap-6 text-[18px] font-bold whitespace-nowrap`}
        >
          <ul className="flex flex-col xl:flex-row gap-3 xl:gap-6 items-stretch xl:items-center">
            {links.map((l) => (
              <li key={l.to} className="navbar_link">
                <NavLink to={l.to} onClick={close} className="block cursor-pointer">
                  {l.label}
                </NavLink>
                <div className="slider"></div>
              </li>
            ))}
          </ul>

          <SearchBar onDone={close} />

          <div className="hidden xl:block">
            <CartButton count={cartCount} onClick={() => setShowCart(true)} />
          </div>

          <div className="flex items-center gap-3 xl:gap-4 xl:border-l xl:border-gray-400 xl:pl-6 pt-3 xl:pt-0 border-t border-gray-300 xl:border-t-0">
            {user ? (
              <>
                <span className="text-[#088178] max-w-[140px] truncate">Hi, {user.name.split(" ")[0]}</span>
                <button
                  onClick={handleLogout}
                  className="border border-[#088178] text-[#088178] rounded-full px-4 py-1 cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={close} className="cursor-pointer">
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={close}
                  className="bg-[#088178] text-white rounded-full px-5 py-1.5 cursor-pointer"
                >
                  Register
                </NavLink>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

const CartButton = ({ count, onClick }) => (
  <button
    onClick={onClick}
    aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`}
    className="relative cursor-pointer p-1"
  >
    <CartIcon />
    {count > 0 && (
      <span className="absolute -top-1 -right-2 min-w-5 h-5 px-1 rounded-full bg-[#088178] text-white text-xs font-bold flex items-center justify-center">
        {count}
      </span>
    )}
  </button>
);

export default Navbar;
