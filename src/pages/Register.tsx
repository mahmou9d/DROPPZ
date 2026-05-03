import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  ArrowLeft,
  Check,
} from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { useSignup } from "@/hooks/useAuth";
import { GoogleLogin } from "@react-oauth/google";
import { useHandleGoogleSuccess } from "@/lib/handleGoogleSuccess";

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const { mutateAsync: signup, isPending } = useSignup();
  const navigate = useNavigate();

  const handleGoogleSuccess = useHandleGoogleSuccess(
    (msg: string, type: "success" | "error") => {
      if (type === "success") {
        toast.success(msg);
        navigate("/");
      } else {
        toast.error(msg);
      }
    },
  );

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
    try {
      await signup({
        full_name: `${firstName} ${lastName}`.trim(),
        email,
        password1: password,
        password2: password,
      });
      toast.success("تم إنشاء الحساب ✓ سجّل الدخول الآن");
      navigate("/login");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const data = err?.response?.data || {};
      const msg =
        data.detail ||
        data.email ||
        data.password1 ||
        data.non_field_errors ||
        data.message ||
        "فشل إنشاء الحساب";
      toast.error(String(msg));
    }
  };

  return (
    <AuthLayout
      title="انضم لعائلة DROPPZ"
      subtitle="أنشئ حسابك في أقل من دقيقة وابدأ التسوق"
      footer={
        <>
          عندك حساب بالفعل؟{" "}
          <Link to="/login" className="text-burnt font-bold hover:underline">
            سجل دخولك
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Google */}
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={(res) =>
              res.credential && handleGoogleSuccess(res.credential)
            }
            onError={() => toast.error("فشل إنشاء الحساب بـ Google")}
            theme="outline"
            shape="rectangular"
            width="360"
            text="signup_with"
          />
        </div>

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <span className="relative flex justify-center text-xs uppercase">
            <span className="bg-cream px-3 text-muted-foreground">
              أو بالإيميل
            </span>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="firstName" className="font-semibold">
              الاسم الأول
            </Label>
            <div className="relative">
              <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="firstName"
                placeholder="أحمد"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="h-12 pr-10"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName" className="font-semibold">
              الاسم الأخير
            </Label>
            <Input
              id="lastName"
              placeholder="محمد"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="h-12"
              required
            />
          </div>
        </div>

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

        <div className="space-y-2">
          <Label htmlFor="phone" className="font-semibold">
            رقم الموبايل
          </Label>
          <div className="relative">
            <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="phone"
              type="tel"
              placeholder="01xxxxxxxxx"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-12 pr-10"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="font-semibold">
            كلمة المرور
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

          {password && (
            <ul className="space-y-1 pt-2">
              {strength.map((s) => (
                <li
                  key={s.label}
                  className={`flex items-center gap-2 text-xs ${s.ok ? "text-olive" : "text-muted-foreground"}`}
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

        <div className="flex items-start gap-2 pt-1">
          <Checkbox id="terms" required className="mt-1" />
          <Label
            htmlFor="terms"
            className="text-sm font-normal cursor-pointer leading-relaxed"
          >
            أوافق على{" "}
            <Link
              to="/privacy"
              className="text-burnt hover:underline font-semibold"
            >
              سياسة الخصوصية
            </Link>{" "}
            وشروط الاستخدام
          </Label>
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="w-full h-12 bg-ink text-cream hover:bg-ink/90 font-bold text-base"
        >
          {isPending ? "جاري إنشاء الحساب..." : "إنشاء حسابي"}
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

export default Register;
