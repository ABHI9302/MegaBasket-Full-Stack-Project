import React, { useContext, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../Context/AuthContext";

const Register = () => {
  const { user, register } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters.");
    }
    if (form.password !== form.confirm) {
      return setError("Passwords do not match.");
    }
    setLoading(true);
    try {
      await register(form);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (user) return <Navigate to={redirectTo} replace />;

  const fieldClass =
    "mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 font-normal outline-[#088178]";

  return (
    <section className="min-h-[70vh] flex justify-center items-center bg-white px-4 py-16">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md border border-[#CCE7D0] rounded-2xl p-8 shadow-sm flex flex-col gap-4"
      >
        <h2 className="text-[32px] font-bold text-center">Register</h2>
        <p className="text-center text-sm font-semibold opacity-70">
          Create your Cara Fashion Hub account
        </p>

        {error && (
          <p role="alert" className="text-sm font-semibold text-red-600 bg-red-50 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <label className="font-bold text-sm">
          Full name
          <input name="name" value={form.name} onChange={onChange} required autoComplete="name" className={fieldClass} />
        </label>
        <label className="font-bold text-sm">
          Email
          <input type="email" name="email" value={form.email} onChange={onChange} required autoComplete="email" className={fieldClass} />
        </label>
        <label className="font-bold text-sm">
          Password
          <input type="password" name="password" value={form.password} onChange={onChange} required autoComplete="new-password" className={fieldClass} />
        </label>
        <label className="font-bold text-sm">
          Confirm password
          <input type="password" name="confirm" value={form.confirm} onChange={onChange} required autoComplete="new-password" className={fieldClass} />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="bg-[#088178] text-white font-bold rounded-lg py-3 mt-2 cursor-pointer disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="text-center text-sm font-semibold">
          Already have an account?{" "}
          <Link to="/login" state={location.state} className="text-[#088178] underline">
            Login
          </Link>
        </p>
      </form>
    </section>
  );
};

export default Register;
