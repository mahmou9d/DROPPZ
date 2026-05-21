/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  CreditCard,
  Wallet,
  Truck,
  ShieldCheck,
  Lock,
  MapPin,
  User as UserIcon,
  Phone,
  Mail,
  Tag,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { usePlaceOrder } from "@/hooks/usePayment";
// import { cartAPI } from "@/api/cartApi";
import { storage } from "@/lib/storage";
import { fbTrack } from "@/lib/fbpixel";
import {
  useAddToCart,
  useGetCartItems,
  useRemoveFromCart,
} from "@/hooks/useCart";
import { useGetShippingGovernorates } from "@/hooks/useDashboard";

type Governorate = {
  id: number;
  name: string;
  shipping_fee: string | number;
};

type Payment = "cod" | "card" | "wallet";

const Checkout = () => {
  const { mutate: addToCart } = useAddToCart();
  const { data: items = [],isLoading,isFetched } = useGetCartItems();
  const navigate = useNavigate();
  const { mutateAsync: placeOrder } = usePlaceOrder();
  const { data: governorates } = useGetShippingGovernorates() as {
    data: Governorate[] | undefined;
  };
  const { mutate: removeFromCart } = useRemoveFromCart();
  const govList: Governorate[] = Array.isArray(governorates)
    ? governorates
    : [];
  const [payment, setPayment] = useState<Payment>("cod");
  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => {
      return sum + Number(item.price) * item.quantity;
    }, 0);
  }, [items]);
  useEffect(() => {
    if (items.length > 0) {
      fbTrack("InitiateCheckout", {
        content_ids: items.map((i) => String(i.id)),
        contents: items.map((i) => ({
          id: String(i.id),
          quantity: i.quantity,
        })),
        num_items: items.reduce((s, i) => s + i.quantity, 0),
        value: subtotal,
        currency: "EGP",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "1",
    address: "",
    notes: "",
  });
  // console.log(form.city);
  const selectedGov = govList.find((g) => String(g.id) === form.city);

  const shipping = Number(selectedGov?.shipping_fee) || 50;
  const total = Math.max(0, subtotal - discount) + shipping;
  // console.log(selectedGov);
  const valid = useMemo(
    () =>
      form.fullName.trim().length > 2 &&
      /^01[0-9]{9}$/.test(form.phone) &&
      form.city &&
      form.address.trim().length > 5,
    [form],
  );
  console.log({ isLoading, isFetched, itemsLength: items.length });
// if (isLoading || !isFetched) return null;

// if (items.length === 0) return <Navigate to="/products" replace />;

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (!code) return;
    if (code === "BLVCK10") {
      setDiscount(Math.round(subtotal * 0.1));
      toast({ title: "تم تطبيق الكوبون ✓", description: "خصم 10% على الطلب" });
    } else if (code === "WELCOME50") {
      setDiscount(50);
      toast({ title: "تم تطبيق الكوبون ✓", description: "خصم 50 ج.م" });
    } else {
      setDiscount(0);
      toast({
        title: "كوبون غير صالح",
        description: "تأكد من الكود وحاول مجدداً",
        variant: "destructive",
      });
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) {
      toast({
        title: "بيانات ناقصة",
        description: "اكمل البيانات الأساسية",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    try {
      // Push current cart lines to backend so the order has items.
      // Best-effort: backend may already have them for logged-in users.
      const isLoggedIn = !!storage.getToken("access");
      if (!isLoggedIn) {
        // For guests, ensure server cart is in sync via device id
        for (const it of items) {
          if (it.variant.id) {
            try {
              await addToCart({
                variant_id: it.variant.id,
                quantity: it.quantity,
              });
            } catch {
              // ignore
            }
          }
        }
      }

      const paymentMap: Record<Payment, string> = {
        cod: "cod",
        card: "card",
        wallet: "wallet",
      };

      const res = await placeOrder({
        full_name: form.fullName,
        full_address: form.address,
        guest_email: form.email,
        order_notes: form.notes,
        phone_number: form.phone,
        country: "EG",
        payment_method: paymentMap[payment],
        governorate_id: form.city,
      });

      localStorage.setItem("next_step", String(res.next_step));
      localStorage.setItem("order_id", String(res.order_id));
      const orderId = String(res.order_id);
      // if (values.payment_method === "cod") {

      toast({
        title: res.message || "تم تأكيد الطلب 🎉",
        description:
          "طلبك اتسجّل بنجاح وسيتم التواصل معك لتأكيد التفاصيل والشحن",
        variant: "success",
      });
      setLoading(false);
      window.location.href = "/?success=true&order=" + orderId;
      return;
      // }
      // let bostaData = null;
      // if (res?.order_id) {
      //   try {
      //     bostaData = await createBostaShipment(res.order_id);
      //   } catch (bostaErr) {
      //     console.error("فشل إنشاء شحنة بوسطة، لكن الطلب تم تسجيله:", bostaErr);
      //     // لا توقف العملية هنا، حتى لا يضيع الطلب على العميل
      //   }
      // }
      // clear();
      fbTrack("Purchase", {
        content_ids: items.map((i) => String(i.product_id)),
        contents: items.map((i) => ({
          id: String(i.product_id),
          quantity: i.quantity,
        })),
        num_items: items.reduce((s, i) => s + i.quantity, 0),
        value: subtotal,
        currency: "EGP",
        order_id: res?.order_id,
      });
      // toast({
      //   title: "تم تأكيد الطلب 🎉",
      //   description: bostaData?.trackingNumber
      //     ? `طلبك رقم #${res?.order_id} مسجل برقم تتبع بوسطة: ${bostaData.trackingNumber}`
      //     : `طلبك رقم #${res?.order_id} اتسجّل بنجاح`,
      // });
      navigate("/");
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        "تعذّر إتمام الطلب، حاول تاني";
      toast({
        title: "فشل الطلب",
        description: String(msg),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container py-8 md:py-12">
        {/* Heading */}
        <div className="mb-8">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-burnt mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            متابعة التسوق
          </Link>
          <h1 className="font-display font-black text-3xl md:text-5xl text-ink">
            إتمام الشراء
          </h1>
          <div className="flex items-center gap-3 mt-4 text-xs">
            {[
              { n: 1, label: "السلة", done: true },
              { n: 2, label: "الشحن والدفع", done: true, active: true },
              { n: 3, label: "تأكيد", done: false },
            ].map((s, i) => (
              <div key={s.n} className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center font-bold text-[11px]",
                      s.active && "bg-ink text-cream",
                      !s.active && s.done && "bg-burnt text-cream",
                      !s.done && !s.active && "bg-sand text-muted-foreground",
                    )}
                  >
                    {s.done && !s.active ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      s.n
                    )}
                  </span>
                  <span
                    className={cn(
                      "font-semibold",
                      s.active ? "text-ink" : "text-muted-foreground",
                    )}
                  >
                    {s.label}
                  </span>
                </div>
                {i < 2 && <span className="w-8 h-px bg-border" />}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="grid lg:grid-cols-[1fr_420px] gap-8">
          {/* Left: Form */}
          <div className="space-y-6">
            {/* Contact */}
            <section className="bg-card rounded-2xl border border-border p-6 shadow-soft">
              <div className="flex items-center gap-2 mb-5">
                <UserIcon className="w-5 h-5 text-burnt" />
                <h2 className="font-display font-black text-xl text-ink">
                  بيانات التواصل
                </h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field
                  label="الاسم بالكامل *"
                  icon={<UserIcon className="w-4 h-4" />}
                  value={form.fullName}
                  onChange={(v) => setForm({ ...form, fullName: v })}
                  placeholder="مثال: أحمد محمد"
                />
                <Field
                  label="رقم الهاتف *"
                  icon={<Phone className="w-4 h-4" />}
                  value={form.phone}
                  onChange={(v) => setForm({ ...form, phone: v })}
                  placeholder="01xxxxxxxxx"
                  inputMode="tel"
                  maxLength={11}
                />
                <div className="sm:col-span-2">
                  <Field
                    label="البريد الإلكتروني (اختياري)"
                    icon={<Mail className="w-4 h-4" />}
                    value={form.email}
                    onChange={(v) => setForm({ ...form, email: v })}
                    placeholder="example@mail.com"
                    type="email"
                  />
                </div>
              </div>
            </section>

            {/* Shipping */}
            <section className="bg-card rounded-2xl border border-border p-6 shadow-soft">
              <div className="flex items-center gap-2 mb-5">
                <MapPin className="w-5 h-5 text-burnt" />
                <h2 className="font-display font-black text-xl text-ink">
                  عنوان الشحن
                </h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-ink mb-1.5 block">
                    المحافظة *
                  </label>
                  <select
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full h-12 px-3 rounded-xl border border-border bg-background text-sm font-semibold focus:outline-none focus:border-ink"
                  >
                    <option value="">اختر المحافظة</option>
                    {govList.map((g) => (
                      <option key={g.id} value={String(g.id)}>
                        {g.name}{" "}
                        {g.shipping_fee ? `— شحن ${g.shipping_fee} ج.م` : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <Field
                  label="العنوان بالتفصيل *"
                  value={form.address}
                  onChange={(v) => setForm({ ...form, address: v })}
                  placeholder="الشارع، المبنى، الشقة..."
                />
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-ink mb-1.5 block">
                    ملاحظات للطلب (اختياري)
                  </label>
                  <textarea
                    value={form.notes}
                    onChange={(e) =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    rows={3}
                    placeholder="أي تفاصيل إضافية للتوصيل..."
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-ink resize-none"
                  />
                </div>
              </div>
            </section>

            {/* Payment */}
            <section className="bg-card rounded-2xl border border-border p-6 shadow-soft">
              <div className="flex items-center gap-2 mb-5">
                <CreditCard className="w-5 h-5 text-burnt" />
                <h2 className="font-display font-black text-xl text-ink">
                  طريقة الدفع
                </h2>
              </div>
              <div className="space-y-3">
                {[
                  {
                    id: "cod" as Payment,
                    icon: Truck,
                    title: "الدفع عند الاستلام",
                    sub: "ادفع كاش لما يوصلك الطلب",
                  },
                  // {
                  //   id: "card" as Payment,
                  //   icon: CreditCard,
                  //   title: "بطاقة ائتمانية",
                  //   sub: "Visa / Mastercard / Meeza",
                  // },
                  // {
                  //   id: "wallet" as Payment,
                  //   icon: Wallet,
                  //   title: "محفظة إلكترونية",
                  //   sub: "InstaPay / Vodafone Cash",
                  // },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPayment(opt.id)}
                    className={cn(
                      "w-full flex items-center gap-4 p-4 rounded-xl border-2 text-right transition-all",
                      payment === "cod"
                        ? "border-ink bg-sand/40"
                        : "border-border hover:border-ink/40",
                    )}
                  >
                    <div
                      className={cn(
                        "w-11 h-11 rounded-lg flex items-center justify-center shrink-0",
                        payment === opt.id
                          ? "bg-ink text-cream"
                          : "bg-sand text-ink",
                      )}
                    >
                      <opt.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-sm text-ink">{opt.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {opt.sub}
                      </p>
                    </div>
                    <div
                      className={cn(
                        "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                        payment === opt.id
                          ? "border-ink bg-ink"
                          : "border-border",
                      )}
                    >
                      {payment === opt.id && (
                        <Check className="w-3 h-3 text-cream" />
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {/* {payment === "card" && (
                <div className="mt-5 p-4 rounded-xl bg-sand/40 border border-border space-y-3 animate-fade-in">
                  <Field
                    label="رقم البطاقة"
                    placeholder="•••• •••• •••• ••••"
                    value=""
                    onChange={() => {}}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Field
                      label="MM/YY"
                      placeholder="12/27"
                      value=""
                      onChange={() => {}}
                    />
                    <Field
                      label="CVV"
                      placeholder="•••"
                      value=""
                      onChange={() => {}}
                    />
                  </div>
                </div>
              )} */}
            </section>
          </div>

          {/* Right: Summary */}
          <aside className="lg:sticky lg:top-24 h-fit">
            <div className="bg-card rounded-2xl border border-border p-6 shadow-elegant">
              <h2 className="font-display font-black text-xl text-ink mb-5">
                ملخص الطلب
              </h2>

              <ul className="space-y-4 max-h-72 overflow-y-auto pl-1 -ml-1">
                {items.map((item) => {
                  const image = item.variant.images[0];

                  const src = typeof image === "string" ? image : image?.url;
                  return (
                    <li key={item.id} className="flex gap-3 items-start">
                      <div className="relative w-16 h-20 rounded-lg overflow-hidden bg-sand shrink-0">
                        <img
                          src={src}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute -top-1.5 -left-1.5 bg-ink text-cream text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-xs text-ink leading-tight line-clamp-2">
                          {item.name}
                        </p>
                        <p className="text-[16px] text-muted-foreground mt-0.5">
                          · مقاس {item.variant.volume}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-5">
                        <span className="font-bold text-sm text-ink whitespace-nowrap">
                          {Number(item.price) * item.quantity} ج.م
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-[16px] text-muted-foreground hover:text-red-500 transition-colors"
                        >
                          حذف
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Coupon */}
              <div className="mt-5 pt-5 border-t border-border">
                <label className="text-xs font-bold text-ink mb-2 block flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  كوبون خصم
                </label>
                <div className="flex gap-2">
                  <input
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder="DROPPZ0"
                    className="flex-1 h-11 px-3 rounded-lg border border-border bg-background text-sm font-semibold focus:outline-none focus:border-ink uppercase"
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    className="px-4 h-11 rounded-lg bg-ink text-cream text-sm font-bold hover:bg-burnt transition-colors"
                  >
                    تطبيق
                  </button>
                </div>
              </div>

              {/* Totals */}
              <div className="mt-5 pt-5 border-t border-border space-y-2 text-sm">
                <Row label="المجموع الفرعي" value={`${subtotal} ج.م`} />
                {discount > 0 && (
                  <Row label="الخصم" value={`- ${discount} ج.م`} accent />
                )}
                <Row
                  label="الشحن"
                  value={shipping === 0 ? "مجاني" : `${shipping} ج.م`}
                />
              </div>

              <div className="mt-4 pt-4 border-t-2 border-ink flex justify-between items-baseline">
                <span className="font-bold text-ink">الإجمالي</span>
                <span className="font-display font-black text-2xl text-ink">
                  {total} <span className="text-sm">ج.م</span>
                </span>
              </div>

              <button
                type="submit"
                // disabled={!valid || loading}
                className="mt-5 w-full bg-ink text-cream font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-burnt transition-colors shadow-elegant disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Lock className="w-4 h-4" />
                {loading ? "جاري تأكيد الطلب..." : `تأكيد الطلب · ${total} ج.م`}
              </button>

              <div className="mt-4 grid grid-cols-2 gap-3 text-[11px] text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-olive" />
                  دفع آمن 100%
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-olive" />
                  شحن لكل المحافظات
                </div>
              </div>
            </div>
          </aside>
        </form>
      </main>
      <Footer />
    </div>
  );
};

const Row = ({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) => (
  <div className="flex justify-between">
    <span className="text-muted-foreground">{label}</span>
    <span className={cn("font-bold", accent ? "text-burnt" : "text-ink")}>
      {value}
    </span>
  </div>
);

type FieldProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  inputMode?: "text" | "tel" | "email" | "numeric";
  maxLength?: number;
  icon?: React.ReactNode;
};

const Field = ({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode,
  maxLength,
  icon,
}: FieldProps) => (
  <div>
    <label className="text-xs font-bold text-ink mb-1.5 block">{label}</label>
    <div className="relative">
      {icon && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          {icon}
        </span>
      )}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        type={type}
        inputMode={inputMode}
        maxLength={maxLength}
        className={cn(
          "w-full h-12 rounded-xl border border-border bg-background text-sm font-semibold focus:outline-none focus:border-ink",
          icon ? "pr-10 pl-3" : "px-3",
        )}
      />
    </div>
  </div>
);

export default Checkout;
