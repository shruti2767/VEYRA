
import { useState } from "react";
import {
  loginUser,
  registerUser,
  verifyEmailOtp,
  resendEmailOtp,
  forgotPassword,
  resetPassword,
} from "./api";
import "./Login.css";

function Login({ onLogin }) {
  const [page, setPage] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function clearMessages() {
    setError("");
    setMessage("");
  }

  function changePage(nextPage) {
    clearMessages();
    setPage(nextPage);
  }

  function getErrorMessage(err, fallback) {
    const serverMessage =
      err?.response?.data?.message ||
      err?.response?.data?.detail ||
      err?.message;

    if (
      serverMessage?.toLowerCase().includes("already registered") ||
      serverMessage?.toLowerCase().includes("already exists") ||
      serverMessage?.toLowerCase().includes("duplicate")
    ) {
      return "Email already registered. Please sign in or use another email address.";
    }

    return serverMessage || fallback;
  }

  async function handleLogin(event) {
    event.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      const token = await loginUser(email.trim().toLowerCase(), password);

      if (!token || !token.trim()) {
        throw new Error("The server returned an empty token.");
      }

      localStorage.setItem("veyraToken", token.trim());
      onLogin(token.trim());

    } catch (err) {
      setError(getErrorMessage(err, "Login failed. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    clearMessages();

    const cleanEmail = email.trim().toLowerCase();

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      await registerUser(name.trim(), cleanEmail, password);

      setEmail(cleanEmail);
      setOtp("");
      setPassword("");
      setConfirmPassword("");

      setPage("verify-email");
      setMessage("Account created successfully. Enter the OTP sent to your email.");

    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Registration failed. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyEmail(event) {
    event.preventDefault();
    clearMessages();

    if (otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      await verifyEmailOtp(email.trim().toLowerCase(), otp);

      setPage("login");
      setPassword("");
      setOtp("");

      setMessage("Email verified successfully. You can now sign in.");

    } catch (err) {
      setError(
        getErrorMessage(err, "OTP verification failed.")
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    clearMessages();
    setLoading(true);

    try {
      await resendEmailOtp(email.trim().toLowerCase());

      setMessage("A new OTP has been sent to your email.");

    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to resend OTP.")
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword(event) {
    event.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      await forgotPassword(email.trim().toLowerCase());

      setPage("reset-password");
      setOtp("");

      setMessage(
        "If the account exists, a password reset OTP has been sent."
      );

    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to process password reset.")
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault();
    clearMessages();

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      await resetPassword(
        email.trim().toLowerCase(),
        otp,
        password
      );

      setPage("login");
      setOtp("");
      setPassword("");
      setConfirmPassword("");

      setMessage("Password reset successfully. Please sign in.");

    } catch (err) {
      setError(
        getErrorMessage(err, "Password reset failed.")
      );
    } finally {
      setLoading(false);
    }
  }

  const titles = {
    login: [
      "Welcome back",
      "Sign in to continue your career journey."
    ],
    register: [
      "Create account",
      "Start building your career with VEYRA."
    ],
    "verify-email": [
      "Verify your email",
      "Enter the 6-digit OTP sent to your email."
    ],
    forgot: [
      "Forgot password?",
      "Enter your registered email address."
    ],
    "reset-password": [
      "Reset password",
      "Enter your OTP and choose a new password."
    ],
  };

  return (
    <main className="login-page">
      <section className="login-card">

        <div className="login-brand">
          VEYRA<span>.</span>
        </div>

        <p className="login-subtitle">
          Your career. Your next opportunity.
        </p>

        <h1 className="login-heading">
          {titles[page][0]}
        </h1>

        <p className="login-description">
          {titles[page][1]}
        </p>

        {page === "login" && (
          <form onSubmit={handleLogin}>

            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <label htmlFor="password">Password</label>

            <div className="password-field">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "🙈" : "👁"}
              </button>
            </div>

            <button
              type="button"
              className="auth-text-button forgot-link"
              onClick={() => changePage("forgot")}
            >
              Forgot password?
            </button>

            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>

            <p className="auth-switch">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => changePage("register")}
              >
                Create Account
              </button>
            </p>

          </form>
        )}

        {page === "register" && (
          <form onSubmit={handleRegister}>

            <label htmlFor="name">Full name</label>
            <input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />

            <label htmlFor="register-email">Email address</label>
            <input
              id="register-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />

            <label htmlFor="confirm-password">
              Confirm password
            </label>
            <input
              id="confirm-password"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />

            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>

            <p className="auth-switch">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => changePage("login")}
              >
                Sign in
              </button>
            </p>

          </form>
        )}

        {page === "verify-email" && (
          <form onSubmit={handleVerifyEmail}>

            <label htmlFor="otp">
              Email verification OTP
            </label>

            <input
              id="otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, ""))
              }
              required
            />

            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Verifying..." : "Verify Email"}
            </button>

            <p className="auth-switch">
              Didn't receive OTP?{" "}
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={loading}
              >
                Resend OTP
              </button>
            </p>

          </form>
        )}

        {page === "forgot" && (
          <form onSubmit={handleForgotPassword}>

            <label htmlFor="forgot-email">
              Registered email address
            </label>

            <input
              id="forgot-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Sending OTP..." : "Send Reset OTP"}
            </button>

            <p className="auth-switch">
              Remember your password?{" "}
              <button
                type="button"
                onClick={() => changePage("login")}
              >
                Sign in
              </button>
            </p>

          </form>
        )}

        {page === "reset-password" && (
          <form onSubmit={handleResetPassword}>

            <label htmlFor="reset-otp">
              Password reset OTP
            </label>

            <input
              id="reset-otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, ""))
              }
              required
            />

            <label htmlFor="new-password">
              New password
            </label>

            <input
              id="new-password"
              type="password"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />

            <label htmlFor="confirm-new-password">
              Confirm new password
            </label>

            <input
              id="confirm-new-password"
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />

            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>

          </form>
        )}

        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p className="login-message" role="status">
            {message}
          </p>
        )}

        <p className="login-footer">
          Intelligent career readiness starts here.
        </p>

      </section>
    </main>
  );
}

export default Login;
