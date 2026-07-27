import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const HIDE_BACK_PATHS = new Set([
  "/",
  "/home",
  "/user/dashboard",
  "/driver",
  "/admin",
]);

export default function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();

  if (HIDE_BACK_PATHS.has(location.pathname)) {
    return null;
  }

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/", { replace: true });
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-3 py-1.5 text-sm font-medium text-gm-navy transition hover:bg-gm-soft"
    >
      <ArrowLeft className="h-4 w-4" />
      Back
    </button>
  );
}
