import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Mail,
  ArrowLeft,
  Check,
  Lock,
  Eye,
  EyeOff,
  AlertTriangle,
} from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { usePasswordResetConfirm } from "@/hooks/useAuth";

export const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);

  const { mutateAsync: resetConfirm, isPending } = usePasswordResetConfirm();

  const strength = [
    { label: "٨ حروف على الأقل", ok: password.length >= 8 },
    {
      label: "حرف كبير وصغير",
      ok: /[a-z]/.test(password) && /[A-Z]/.test(password),
    },
    { label: "رقم واحد على الأقل", ok: /\d/.test(password) },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("كلمتا المرور غير متطابقتين");
      return;
    }
    if (!token) {
      toast.error("رابط غير صالح");
      return;
    }
    try {
      await resetConfirm({ token, password });
      setSuccess(true);
      toast.success("تم تغيير كلمة المرور ✓ سجّل الدخول الآن");
      setTimeout(() => navigate("/login"), 2000);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const data = err?.response?.data || {};
      const msg =
        data.detail ||
        data.password ||
        data.token ||
        data.message ||
        "فشل تغيير كلمة المرور";
      toast.error(String(msg));
    }
  };

  // ── Invalid / expired token ──
  if (!token) {
    return (
      <AuthLayout
        title="رابط غير صالح"
        subtitle="هذا الرابط لم يعد صالحاً أو انتهت مدته"
        footer={
          <Link
            to="/forgot-password"
            className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            طلب رابط جديد
          </Link>
        }
      >
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
            <AlertTriangle className="w-7 h-7" />
          </span>
          <p className="text-sm text-muted-foreground leading-relaxed">
            الرابط الذي استخدمته لإعادة تعيين كلمة المرور غير صالح حالياً.
            <br />
            يرجى طلب رابط جديد.
          </p>
          <Link to="/forgot-password">
            <Button className="h-11 bg-ink text-cream hover:bg-ink/90 font-bold px-8">
              طلب رابط جديد
            </Button>
          </Link>
        </div>
      </AuthLayout>
    );
  }

  // ── Success state ──
  if (success) {
    return (
      <AuthLayout
        title="تم تحديث كلمة المرور"
        subtitle="جارٍ تحويلك لصفحة تسجيل الدخول…"
        footer={null}
      >
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-olive/20 text-olive">
            <Check className="w-7 h-7" />
          </span>
          <p className="text-sm text-muted-foreground">
            كلمة المرور الجديدة جاهزة. سيتم تحويلك تلقائياً…
          </p>
        </div>
      </AuthLayout>
    );
  }

  // ── Main form ──
  return (
    <AuthLayout
      title="تعيين كلمة مرور جديدة"
      subtitle="يجب أن تختلف كلمة مرورك الجديدة عن السابقة"
      footer={
        <Link
          to="/login"
          className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          الرجوع لتسجيل الدخول
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password" className="font-semibold">
            كلمة المرور الجديدة
          </Label>
          <div className="relative">
            <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 pr-10 pl-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-ink"
              aria-label="إظهار كلمة المرور"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Strength indicators */}
          {password && (
            <ul className="space-y-1 pt-2">
              {strength.map((s) => (
                <li
                  key={s.label}
                  className={`flex items-center gap-2 text-xs ${
                    s.ok ? "text-olive" : "text-muted-foreground"
                  }`}
                >
                  <Check
                    className={`w-3.5 h-3.5 ${s.ok ? "opacity-100" : "opacity-30"}`}
                  />
                  {s.label}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Confirm password */}
        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="font-semibold">
            تأكيد كلمة المرور
          </Label>
          <div className="relative">
            <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`h-12 pr-10 pl-10 ${
                confirmPassword && confirmPassword !== password
                  ? "border-red-400 focus-visible:ring-red-400"
                  : ""
              }`}
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-ink"
              aria-label="إظهار تأكيد كلمة المرور"
            >
              {showConfirm ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {confirmPassword && confirmPassword !== password && (
            <p className="text-xs text-red-500">كلمتا المرور غير متطابقتين</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="w-full h-12 bg-ink text-cream hover:bg-ink/90 font-bold text-base"
        >
          {isPending ? "جاري التحديث..." : "تعيين كلمة المرور"}
        </Button>

        <Link
          to="/"
          className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-ink transition-colors pt-1"
        >
          <ArrowLeft className="w-4 h-4" />
          الرجوع للرئيسية
        </Link>
      </form>
    </AuthLayout>
  );
};
