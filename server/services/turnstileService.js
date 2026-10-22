export const verifyTurnstileToken = async (token, ip = null) => {
  try {
    if (!token) {
      return false;
    }

    const formData = new URLSearchParams();

    formData.append(
      "secret",
      process.env.TURNSTILE_SECRET_KEY
    );

    formData.append("response", token);

    if (ip) {
      formData.append("remoteip", ip);
    }

    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData,
      }
    );

    const result = await response.json();

    console.log("TURNSTILE RESULT:", result);

    return result.success === true;
  } catch (error) {
    console.error("Turnstile verification error:", error);

    return false;
  }
};