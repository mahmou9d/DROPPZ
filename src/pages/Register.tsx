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

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const { mutateAsync: signup, isPending } = useSignup();
  const navigate = useNavigate();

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
        <Button
          type="button"
          variant="outline"
          className="w-full h-12 font-semibold border-2 hover:bg-sand"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.83z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
            />
          </svg>
          إنشاء حساب باستخدام Google
        </Button>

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
