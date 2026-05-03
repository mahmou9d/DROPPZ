import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, ArrowLeft } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { useLogin } from "@/hooks/useAuth";
import { GoogleLogin } from "@react-oauth/google";
import { useHandleGoogleSuccess } from "@/lib/handleGoogleSuccess";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { mutateAsync: login, isPending } = useLogin();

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login({ email, password });
      toast.success("تم تسجيل الدخول بنجاح ✓");
      navigate("/");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.non_field_errors ||
        "فشل تسجيل الدخول، تحقق من البيانات";
      toast.error(String(msg));
    }
  };

  return (
    <AuthLayout
      title="مرحباً بعودتك 👋"
      subtitle="سجل دخولك للمتابعة لحسابك في DROPPZ"
      footer={
        <>
          ماعندكش حساب؟{" "}
          <Link to="/register" className="text-burnt font-bold hover:underline">
            أنشئ حساب جديد
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Google */}
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={(res) =>
              res.credential && handleGoogleSuccess(res.credential)
            }
            onError={() => toast.error("فشل تسجيل الدخول بـ Google")}
            theme="outline"
            shape="rectangular"
            width="360"
          />
        </div>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <span className="relative flex justify-center text-xs uppercase ">
            <span className="bg-cream px-3 text-muted-foreground">
              أو بالإيميل
            </span>
          </span>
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
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="font-semibold">
              كلمة المرور
            </Label>
          </div>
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
          <Link
            to="/forgot-password"
            className="text-xs text-burnt hover:underline font-semibold"
          >
            نسيت كلمة المرور؟
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Checkbox id="remember" />
          <Label
            htmlFor="remember"
            className="text-sm font-normal cursor-pointer"
          >
            تذكرني على هذا الجهاز
          </Label>
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="w-full h-12 bg-ink text-cream hover:bg-ink/90 font-bold text-base"
        >
          {isPending ? "جاري الدخول..." : "تسجيل الدخول"}
        </Button>

        <Link
          to="/"
          className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-ink transition-colors pt-2"
        >
          <ArrowLeft className="w-4 h-4" />
          الرجوع للرئيسية
        </Link>
      </form>
    </AuthLayout>
  );
};

export default Login;
