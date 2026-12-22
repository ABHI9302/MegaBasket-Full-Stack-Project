import React, { useContext, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { main } from "../Context/MainContext";

const SearchBar = ({ onDone }) => {
  const { Products } = useContext(main);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  // close suggestions when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const term = query.trim().toLowerCase();
  const suggestions = term
    ? Products.filter(
        (p) => p.name.toLowerCase().includes(term) || p.brandName.toLowerCase().includes(term)
      ).slice(0, 5)
    : [];

  const submit = (e) => {
    e.preventDefault();
    setOpen(false);
    navigate(term ? `/shop?q=${encodeURIComponent(query.trim())}` : "/shop");
    onDone?.();
  };

  const pick = (id) => {
    setOpen(false);
    setQuery("");
    navigate(`/${id}`);
    onDone?.();
  };

  return (
    <div ref={boxRef} className="relative xl:flex-1 xl:min-w-[130px] xl:max-w-[260px]" onClick={(e) => e.stopPropagation()}>
      <form onSubmit={submit} role="search" className="flex items-center bg-white rounded-full border border-gray-300 overflow-hidden w-full">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search products..."
          aria-label="Search products"
          className="px-4 py-2 text-[16px] font-normal outline-none w-full min-w-0"
        />
        <button type="submit" aria-label="Search" className="px-4 py-2 bg-[#088178] text-white text-[16px] cursor-pointer">
          🔍
        </button>
      </form>

      {open && term && (
        <ul className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-gray-200 z-50 overflow-hidden min-w-64">
          {suggestions.length === 0 ? (
            <li className="px-4 py-3 text-[15px] font-semibold opacity-70">No products found</li>
          ) : (
            suggestions.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => pick(p.id)}
                  className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-[#e3e6f3] cursor-pointer"
                >
                  <img src={p.img} alt="" className="w-10 h-10 object-cover rounded-md" />
                  <span className="flex-1 text-[15px] font-semibold leading-tight">{p.name}</span>
                  <span className="text-[15px] font-bold text-[#088178]">{p.price}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};

export default SearchBar;
