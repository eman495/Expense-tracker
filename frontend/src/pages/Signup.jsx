import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User, Eye, EyeOff, Wallet, ArrowLeft } from "lucide-react";
import { signupStyles as s } from "../assets/dummyStyles";
import api from "../utils/api";

const Signup = ({ onLogin }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required.";
    if (!form.email.trim()) errs.email = "Email is required.";
    if (form.password.length < 8)
      errs.password = "Password must be at least 8 characters.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    if (!validate()) return;

    setLoading(true);
    try {
      const { data } = await api.post("/user/register", form);
      if (data.success) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        onLogin?.(data.user, data.token);
        navigate("/");
      } else {
        setApiError(data.message || "Registration failed.");
      }
    } catch (err) {
      setApiError(err?.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.pageContainer}>
      <div className={s.cardContainer}>
        <div className={s.header}>
          <button onClick={() => navigate("/login")} className={s.backButton}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className={s.avatar}>
            <Wallet className="w-9 h-9 text-white" />
          </div>
          <h1 className={s.headerTitle}>Create Account</h1>
          <p className={s.headerSubtitle}>Start tracking your expenses today</p>
        </div>

        <div className={s.formContainer}>
          {apiError && <p className={s.apiError}>{apiError}</p>}

          <form onSubmit={handleSubmit}>
            <div className="mb-5">
              <label className={s.label}>Full Name</label>
              <div className={s.inputContainer}>
                <div className={s.inputIcon}>
                  <User className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className={`${s.input} ${
                    fieldErrors.name ? "border-red-400" : "border-gray-200"
                  }`}
                />
              </div>
              {fieldErrors.name && (
                <p className={s.fieldError}>{fieldErrors.name}</p>
              )}
            </div>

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
                  className={`${s.input} ${
                    fieldErrors.email ? "border-red-400" : "border-gray-200"
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className={s.fieldError}>{fieldErrors.email}</p>
              )}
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
                  placeholder="At least 8 characters"
                  className={`${s.passwordInput} ${
                    fieldErrors.password ? "border-red-400" : "border-gray-200"
                  }`}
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
              {fieldErrors.password && (
                <p className={s.fieldError}>{fieldErrors.password}</p>
              )}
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
                  Creating account...
                </>
              ) : (
                "Sign Up"
              )}
            </button>
          </form>

          <div className={s.signInContainer}>
            <span className={s.signInText}>Already have an account? </span>
            <Link to="/login" className={s.signInLink}>
              Log in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
