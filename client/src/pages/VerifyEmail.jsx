
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

function VerifyEmail() {
  const { token } = useParams();

  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/auth/verify-email/${token}`
        );

        if (response.data.success) {
          setStatus("success");
          setMessage(
            response.data.message || "Your email has been verified successfully."
          );
        } else {
          setStatus("error");
          setMessage(
            response.data.message || "Email verification failed."
          );
        }
      } catch (error) {
        setStatus("error");
        setMessage(
          error.response?.data?.message ||
            "Email verification failed. The link may be invalid or expired."
        );
      }
    };

    if (token) {
      verifyEmail();
    } else {
      setStatus("error");
      setMessage("Verification token is missing.");
    }
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 text-center">

        {status === "verifying" && (
          <>
            <div className="mx-auto mb-5 h-10 w-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />

            <h1 className="text-2xl font-bold text-slate-900">
              Verifying Your Email
            </h1>

            <p className="text-slate-500 mt-2">
              Please wait while we verify your account...
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="text-5xl mb-4">✅</div>

            <h1 className="text-2xl font-bold text-green-600">
              Email Verified!
            </h1>

            <p className="text-slate-600 mt-2">
              {message}
            </p>

            <Link
              to="/login"
              className="inline-block mt-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold"
            >
              Go to Login
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <div className="text-5xl mb-4">❌</div>

            <h1 className="text-2xl font-bold text-red-600">
              Verification Failed
            </h1>

            <p className="text-slate-600 mt-2">
              {message}
            </p>

            <Link
              to="/register"
              className="inline-block mt-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold"
            >
              Back to Register
            </Link>
          </>
        )}

      </div>
    </div>
  );
}

export default VerifyEmail;
