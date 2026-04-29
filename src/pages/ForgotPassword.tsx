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
import { usePasswordReset, usePasswordResetConfirm } from "@/hooks/useAuth";

// ─── Forgot Password ──────────────────────────────────────────────────────────

export const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const { mutateAsync: sendReset, isPending } = usePasswordReset();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sendReset(email);
      setEmailSent(true);
      toast.success("تم إرسال رابط الاستعادة ✓");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const data = err?.response?.data || {};
      const msg =
        data.detail || data.email || data.message || "فشل إرسال رابط الاستعادة";
      toast.error(String(msg));
    }
  };

  return (
    <AuthLayout
      title="استعادة كلمة المرور"
      subtitle="أدخل إيميلك وهنبعتلك رابط الاستعادة"
      footer={
        <>
          <Link
            to="/login"
            className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            الرجوع لتسجيل الدخول
          </Link>
        </>
      }
    >
      {/* ── Success banner ── */}
      {emailSent && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-olive/30 bg-olive/10 px-4 py-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-olive text-cream">
            <Check className="w-3 h-3" />
          </span>
          <div className="text-right">
            <p className="text-sm font-semibold text-ink">
              تحقق من بريدك الإلكتروني
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              أرسلنا رابط الاستعادة إلى{" "}
              <span className="font-semibold text-burnt">{email}</span>
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              لم تجده؟ تحقق من مجلد الرسائل غير المرغوب فيها.
            </p>
          </div>
        </div>
      )}

      {/* ── Form ── */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email" className="font-semibold">
            البريد الإلكتروني
          </Label>
          <div className="relative">
            <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 pr-10"
              required
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={isPending || emailSent}
          className="w-full h-12 bg-ink text-cream hover:bg-ink/90 font-bold text-base"
        >
          {isPending
            ? "جاري الإرسال..."
            : emailSent
              ? "تم الإرسال ✓"
              : "إرسال رابط الاستعادة"}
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
