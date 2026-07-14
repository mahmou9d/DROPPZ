import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Products from "./pages/Products.tsx";
import ProductDetail from "./pages/ProductDetail.tsx";
import Login from "./pages/Login.tsx";
import Register from "./pages/Register.tsx";
import About from "./pages/About.tsx";
import Shipping from "./pages/Shipping.tsx";
import Privacy from "./pages/Privacy.tsx";
import NotFound from "./pages/NotFound.tsx";
import CartDrawer from "./components/CartDrawer.tsx";
import WhatsAppButton from "./components/WhatsAppButton.tsx";
import Checkout from "./pages/Checkout.tsx";
import AdminLayout from "./components/admin/Adminlayout.tsx";
import { ProtectedRoute } from "./components/ProtectedRoute.tsx";
import OverviewPage from "./components/admin/Overviewpage.tsx";
import CategoriesPage from "./components/admin/Categoriespage.tsx";
import ProductsPage from "./components/admin/Productspage.tsx";
import Orderspage from "./components/admin/Orderspage.tsx";
import { useFacebookPixel } from "./hooks/useFacebookPixel.ts";
import { CatsProvider } from "./context/CatsContext.tsx";
import { ResetPassword } from "./pages/ResetPassword.tsx";
import { ForgotPassword } from "./pages/ForgotPassword.tsx";
import OrderHistory from "./pages/OrderHistory.tsx";
import { GoogleOAuthProvider } from "@react-oauth/google";
import DeviceIDProvider from "./context/DeviceIDProvider.tsx";
import BannersSettingsPage from "./components/admin/Bannerspage.tsx";
import { PaymentPopup } from "./components/Paymentresult.tsx";
import AnalyticsTracker from "./components/AnalyticsTracker.tsx";

const queryClient = new QueryClient();

const PixelTracker = () => {
  useFacebookPixel();
  return null;
};

const App = () => (
  <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CatsProvider>
          <Toaster />
          <Sonner />
          <DeviceIDProvider />
          <BrowserRouter>
            <AnalyticsTracker />
            <PixelTracker />
            <CartDrawer />
            <WhatsAppButton />
            <PaymentPopup />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/about" element={<About />} />
              <Route path="/shipping" element={<Shipping />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/order-history" element={<OrderHistory />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <OverviewPage />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/categories"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <CategoriesPage />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/products"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <ProductsPage />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/orders"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <Orderspage />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/banners"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <BannersSettingsPage />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </CatsProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </GoogleOAuthProvider>
);

export default App;
