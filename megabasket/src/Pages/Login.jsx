import React, { useContext, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../Context/AuthContext";

const Login = () => {
  const { user, login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (user) return <Navigate to={redirectTo} replace />;

  return (
    <section className="min-h-[70vh] flex justify-center items-center bg-white px-4 py-16">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md border border-[#CCE7D0] rounded-2xl p-8 shadow-sm flex flex-col gap-4"
      >
        <h2 className="text-[32px] font-bold text-center">Login</h2>
        <p className="text-center text-sm font-semibold opacity-70">
          Welcome back to Cara Fashion Hub
        </p>

        {location.state?.from && (
          <p className="text-sm font-semibold bg-[#e3e6f3] rounded-lg px-3 py-2">
            Please login to continue.
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm font-semibold text-red-600 bg-red-50 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <label className="font-bold text-sm">
          Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={onChange}
            required
            autoComplete="email"
            className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 font-normal outline-[#088178]"
          />
        </label>

        <label className="font-bold text-sm">
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={onChange}
            required
            autoComplete="current-password"
            className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 font-normal outline-[#088178]"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="bg-[#088178] text-white font-bold rounded-lg py-3 mt-2 cursor-pointer disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-center text-sm font-semibold">
          New here?{" "}
          <Link to="/register" state={location.state} className="text-[#088178] underline">
            Create an account
          </Link>
        </p>
      </form>
    </section>
  );
};

export default Login;
