import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, Wallet, AlertCircle } from "lucide-react";
import { loginStyles as s } from "../assets/dummyStyles";
import api from "../utils/api";

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email || !form.password) {
      setError("Both fields are required.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post("/user/login", form);
      if (data.success) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        onLogin?.(data.user, data.token);
        navigate("/");
      } else {
        setError(data.message || "Login failed.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.pageContainer}>
      <div className={s.cardContainer}>
        <div className={s.header}>
          <div className={s.avatar}>
            <Wallet className="w-10 h-10 text-white" />
          </div>
          <h1 className={s.headerTitle}>Welcome Back</h1>
          <p className={s.headerSubtitle}>Log in to manage your expenses</p>
        </div>

        <div className={s.formContainer}>
          {error && (
            <div className={s.errorContainer}>
              <div className={s.errorIcon}>
                <AlertCircle className="w-4 h-4 text-red-600" />
              </div>
              <span className={s.errorText}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-5">
              <label className={s.label}>Email</label>
              <div className={s.inputContainer}>
                <div className={s.inputIcon}>
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={s.input}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="mb-5">
              <label className={s.label}>Password</label>
              <div className={s.inputContainer}>
                <div className={s.inputIcon}>
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={s.passwordInput}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className={s.passwordToggle}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`${s.button} ${loading ? s.buttonDisabled : ""}`}
            >
              {loading ? (
                <>
                  <svg className={s.spinner} viewBox="0 0 24 24" fill="none">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    />
                  </svg>
                  Logging in...
                </>
              ) : (
                "Log In"
              )}
            </button>
          </form>

          <div className={s.signUpContainer}>
            <span className={s.signUpText}>Don't have an account? </span>
            <Link to="/signup" className={s.signUpLink}>
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
