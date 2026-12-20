
const API_BASE_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}`;

async function apiRequest(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
  } catch (error) {
    throw new Error(
      "Unable to connect to the server. Please check whether VEYRA backend is running."
    );
  }

  const body = await response.text();

  let data = null;

  try {
    data = body ? JSON.parse(body) : null;
  } catch {
    data = body;
  }

  if (!response.ok) {
    const message =
      data?.detail ||
      data?.message ||
      data?.error ||
      (typeof data === "string" ? data : null) ||
      "Request failed. Please try again.";

    throw new Error(message);
  }

  return data;
}

// LOGIN
export function loginUser(email, password) {
  return apiRequest("/api/users/login", {
    method: "POST",
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  });
}

// REGISTER
export function registerUser(name, email, password) {
  return apiRequest("/api/users", {
    method: "POST",
    body: JSON.stringify({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    }),
  });
}

// VERIFY EMAIL OTP
export function verifyEmailOtp(email, otp) {
  return apiRequest("/api/users/verify-otp", {
    method: "POST",
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      otp,
    }),
  });
}

// RESEND EMAIL OTP
export function resendEmailOtp(email) {
  return apiRequest("/api/users/resend-otp", {
    method: "POST",
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
    }),
  });
}

// FORGOT PASSWORD
export function forgotPassword(email) {
  return apiRequest("/api/users/forgot-password", {
    method: "POST",
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
    }),
  });
}

// RESET PASSWORD
export function resetPassword(email, otp, newPassword) {
  return apiRequest("/api/users/reset-password", {
    method: "POST",
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      otp,
      newPassword,
    }),
  });
}
