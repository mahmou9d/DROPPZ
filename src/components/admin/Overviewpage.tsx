"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  DollarSign,
  Package,
  ShoppingCart,
  Star,
  Users,
  TrendingUp,
  TrendingDown,
  GitCompare,
} from "lucide-react";
import {
  useGetStatusCount,
  useGetTopSelling,
  useGetSalesOrders,
  useGetAnalytics,
} from "@/hooks/useDashboard";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";

const CustomTooltip = ({
  active,
  payload,
  label,
  metric,
  comparisonValue,
  showComparison,
}: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const value = payload[0].value;
    return (
      <div className="bg-[#0f1117] border border-white/10 p-4 rounded-xl shadow-2xl text-right">
        <p className="text-xs text-gray-400 font-bold mb-1">{label}</p>
        <p className="text-lg font-extrabold text-white">
          {metric === "revenue"
            ? `LE ${Number(value).toLocaleString()}`
            : `${value} طلب`}
        </p>
        {metric === "revenue" && data.order_count !== undefined && (
          <p className="text-xs text-gray-500 mt-1">{data.order_count} طلبات</p>
        )}
        {metric === "orders" && data.total_revenue !== undefined && (
          <p className="text-xs text-gray-500 mt-1">
            الإيراد: LE {Number(data.total_revenue).toLocaleString()}
          </p>
        )}
        {showComparison && comparisonValue != null && (
          <p className="text-xs text-amber-400 mt-2 pt-2 border-t border-white/5">
            الفترة السابقة:{" "}
            {metric === "revenue"
              ? `LE ${Number(comparisonValue).toLocaleString()}`
              : `${comparisonValue} طلب`}
          </p>
        )}
      </div>
    );
  }
  return null;
};

export default function OverviewPage() {
  const { data: stats, isLoading: l1 } = useGetStatusCount();
  const { data: topSellingData, isLoading: l3 } = useGetTopSelling();
  const { data: salesData } = useGetSalesOrders();
  const { data: analyticsData, isLoading: lAnalytics } = useGetAnalytics();

  const loading = l1 || l3 || lAnalytics;

  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("daily");
  const [metric, setMetric] = useState<"revenue" | "orders">("revenue");
  const [summaryPeriod, setSummaryPeriod] = useState<
    "all" | "today" | "this_week" | "this_month"
  >("all");
  const [showComparison, setShowComparison] = useState(false);

  const orders = stats?.orders;
  const totalOrders = orders?.total ?? null;
  const totalStock = stats?.products?.total_stock ?? null;
  const totalUsers = stats?.users ?? null;
  const totalSales = stats?.sales ?? null;

  const formatXAxisLabel = (value: string) => {
    if (!value) return "";
    try {
      if (period === "daily") {
        const date = new Date(value);
        return date.toLocaleDateString("ar-EG", {
          weekday: "short",
          day: "numeric",
        });
      }
      if (period === "weekly") {
        const date = new Date(value);
        return `أسـبوع ${date.toLocaleDateString("ar-EG", { month: "numeric", day: "numeric" })}`;
      }
      if (period === "monthly") {
        const [year, month] = value.split("-");
        const date = new Date(Number(year), Number(month) - 1, 1);
        return date.toLocaleDateString("ar-EG", { month: "long" });
      }
    } catch (e) {
      return value;
    }
    return value;
  };

  // NEW: pulls the matching "previous period" total for the current period+metric
  // from analyticsData.summary (yesterday / last_week / last_month)
  const getComparisonValue = () => {
    if (!analyticsData?.summary) return null;
    const { summary } = analyticsData;
    const source =
      period === "daily"
        ? summary.yesterday
        : period === "weekly"
          ? summary.last_week
          : summary.last_month;
    if (!source) return null;
    return metric === "revenue" ? source.total_revenue : source.order_count;
  };

  const comparisonValue = getComparisonValue();

  const getActiveChartData = () => {
    if (!analyticsData?.charts) return [];
    const chartData = analyticsData.charts[period] || [];
    return chartData.map((item: any) => ({
      ...item,
      formattedDate: formatXAxisLabel(
        period === "daily"
          ? item.date
          : period === "weekly"
            ? item.week
            : item.month,
      ),
      value: metric === "revenue" ? item.total_revenue : item.order_count,
    }));
  };

  const activeChartData = getActiveChartData();

  const getSummaryForPeriod = () => {
    if (!analyticsData?.summary) return null;
    const { summary } = analyticsData;
    if (period === "daily") {
      return {
        current: summary.today,
        previous: summary.yesterday,
        change: summary.today_vs_yesterday,
        title: "اليوم مقارنة بأمس",
      };
    }
    if (period === "weekly") {
      return {
        current: summary.this_week,
        previous: summary.last_week,
        change: summary.this_week_vs_last_week,
        title: "هذا الأسبوع مقارنة بالأسبوع الماضي",
      };
    }
    return {
      current: summary.this_month,
      previous: summary.last_month,
      change: summary.this_month_vs_last_month,
      title: "هذا الشهر مقارنة بالشهر الماضي",
    };
  };

  const activeSummary = getSummaryForPeriod();

  const getSummaryMetrics = () => {
    if (summaryPeriod === "all") {
      const overallAov =
        totalSales && totalOrders
          ? Number(totalSales) / Number(totalOrders)
          : 0;
      return {
        sales:
          totalSales != null
            ? `LE ${Number(totalSales).toLocaleString()}`
            : "…",
        orders:
          totalOrders != null ? Number(totalOrders).toLocaleString() : "…",
        aov: overallAov
          ? `LE ${Number(overallAov).toLocaleString(undefined, { maximumFractionDigits: 1 })}`
          : "…",
        salesChange: null,
        ordersChange: null,
        aovChange: null,
        salesTrend: "up" as const,
        ordersTrend: "up" as const,
        aovTrend: "up" as const,
        changeLabel: "",
      };
    }

    const summary = analyticsData?.summary;
    if (!summary) {
      return {
        sales: "…",
        orders: "…",
        aov: "…",
        salesChange: null,
        ordersChange: null,
        aovChange: null,
        salesTrend: "up" as const,
        ordersTrend: "up" as const,
        aovTrend: "up" as const,
        changeLabel: "",
      };
    }

    if (summaryPeriod === "today") {
      const current = summary.today;
      const change = summary.today_vs_yesterday;
      return {
        sales: `LE ${Number(current?.total_revenue || 0).toLocaleString()}`,
        orders: (current?.order_count ?? 0).toLocaleString(),
        aov: `LE ${Number(current?.average_order_value || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })}`,
        salesChange: change?.revenue_change_percentage,
        ordersChange: change?.order_count_change_percentage,
        aovChange: change?.aov_change_percentage,
        salesTrend:
          (change?.revenue_change_percentage ?? 0) >= 0
            ? ("up" as const)
            : ("down" as const),
        ordersTrend:
          (change?.order_count_change_percentage ?? 0) >= 0
            ? ("up" as const)
            : ("down" as const),
        aovTrend:
          (change?.aov_change_percentage ?? 0) >= 0
            ? ("up" as const)
            : ("down" as const),
        changeLabel: "منذ أمس",
      };
    }

    if (summaryPeriod === "this_week") {
      const current = summary.this_week;
      const change = summary.this_week_vs_last_week;
      return {
        sales: `LE ${Number(current?.total_revenue || 0).toLocaleString()}`,
        orders: (current?.order_count ?? 0).toLocaleString(),
        aov: `LE ${Number(current?.average_order_value || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })}`,
        salesChange: change?.revenue_change_percentage,
        ordersChange: change?.order_count_change_percentage,
        aovChange: change?.aov_change_percentage,
        salesTrend:
          (change?.revenue_change_percentage ?? 0) >= 0
            ? ("up" as const)
            : ("down" as const),
        ordersTrend:
          (change?.order_count_change_percentage ?? 0) >= 0
            ? ("up" as const)
            : ("down" as const),
        aovTrend:
          (change?.aov_change_percentage ?? 0) >= 0
            ? ("up" as const)
            : ("down" as const),
        changeLabel: "منذ الأسبوع الماضي",
      };
    }

    // this_month
    const current = summary.this_month;
    const change = summary.this_month_vs_last_month;
    return {
      sales: `LE ${Number(current?.total_revenue || 0).toLocaleString()}`,
      orders: (current?.order_count ?? 0).toLocaleString(),
      aov: `LE ${Number(current?.average_order_value || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })}`,
      salesChange: change?.revenue_change_percentage,
      ordersChange: change?.order_count_change_percentage,
      aovChange: change?.aov_change_percentage,
      salesTrend:
        (change?.revenue_change_percentage ?? 0) >= 0
          ? ("up" as const)
          : ("down" as const),
      ordersTrend:
        (change?.order_count_change_percentage ?? 0) >= 0
          ? ("up" as const)
          : ("down" as const),
      aovTrend:
        (change?.aov_change_percentage ?? 0) >= 0
          ? ("up" as const)
          : ("down" as const),
      changeLabel: "منذ الشهر الماضي",
    };
  };

  const metrics = getSummaryMetrics();

  const statCards = [
    {
      id: 6,
      title: "المبيعات",
      value: metrics.sales,
      gradient: "from-[#fda481] to-[#b4182d]",
      icon: DollarSign,
      trend: metrics.salesTrend,
      change:
        metrics.salesChange != null
          ? `${Math.abs(metrics.salesChange).toFixed(1)}%`
          : "",
      changeLabel: metrics.changeLabel,
    },
    {
      id: 1,
      title: "إجمالي الطلبات",
      value: metrics.orders,
      gradient: "from-[#b4182d] to-[#54162b]",
      icon: ShoppingCart,
      trend: metrics.ordersTrend,
      change:
        metrics.ordersChange != null
          ? `${Math.abs(metrics.ordersChange).toFixed(1)}%`
          : "",
      changeLabel: metrics.changeLabel,
    },
    {
      id: 8,
      title: "متوسط قيمة الطلب (AOV)",
      value: metrics.aov,
      gradient: "from-[#fda481] to-[#54162b]",
      icon: BarChart3,
      trend: metrics.aovTrend,
      change:
        metrics.aovChange != null
          ? `${Math.abs(metrics.aovChange).toFixed(1)}%`
          : "",
      changeLabel: metrics.changeLabel,
    },
    {
      id: 3,
      title: "إجمالي المخزون",
      value: totalStock != null ? Number(totalStock).toLocaleString() : "…",
      gradient: "from-[#fda481] to-[#b4182d]",
      icon: Package,
      trend: "up" as const,
      change: "",
      changeLabel: "",
    },
  ];

  return (
    <>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-4xl font-bold text-white mb-3">لوحة التحكم</h1>
          <p className="text-gray-400 text-base">مرحباً بعودتك</p>
        </div>

        {/* Top Period Selector */}
        <div className="flex items-center gap-1 bg-[#1a1d29] rounded-xl p-1 border border-white/10 self-start md:self-auto">
          {(["all", "today", "this_week", "this_month"] as const).map((p) => {
            const labels = {
              all: "كل الأوقات",
              today: "اليوم",
              this_week: "هذا الأسبوع",
              this_month: "هذا الشهر",
            };
            return (
              <button
                key={p}
                onClick={() => setSummaryPeriod(p)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  summaryPeriod === p
                    ? "bg-gradient-to-r from-[#fda481] to-[#b4182d] text-white shadow-md"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {labels[p]}
              </button>
            );
          })}
        </div>
      </div>

      {loading && (
        <p className="text-xs text-gray-400 mb-4">جاري تحميل الإحصائيات...</p>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => (
          <div
            key={stat.id}
            className="bg-[#1a1d29] rounded-2xl p-7 border border-white/10 hover:border-[#fff]/50 cursor-pointer group"
          >
            <div className="flex items-start justify-between mb-5">
              <div
                className={`w-14 h-14 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-2xl`}
              >
                <stat.icon className="w-7 h-7 text-white" />
              </div>
              {stat.change && (
                <div
                  className={`flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-full ${stat.trend === "up" ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}
                >
                  {stat.trend === "up" ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  <span>{stat.change}</span>
                </div>
              )}
            </div>
            <p className="text-gray-400 text-sm mb-2 font-medium">
              {stat.title}
            </p>
            <p className="text-3xl font-bold text-white mb-1">{stat.value}</p>
            {stat.change && stat.changeLabel ? (
              <p className="text-[11px] text-gray-500 font-medium">
                {stat.changeLabel}
              </p>
            ) : (
              <div className="h-[16px]" />
            )}
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-[#1a1d29] rounded-2xl p-8 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-xl font-bold text-white mb-2">
                  تحليل الأداء والمبيعات
                </h2>
                <p className="text-sm text-gray-400 font-medium">
                  {period === "daily"
                    ? "الأداء اليومي (آخر 7 أيام)"
                    : period === "weekly"
                      ? "الأداء الأسبوعي (آخر 4 أسابيع)"
                      : "الأداء الشهري (آخر 6 أشهر)"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Period Selector */}
                <div className="flex items-center gap-1 bg-[#0f1117] rounded-xl p-1 border border-white/10">
                  <button
                    onClick={() => setPeriod("daily")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      period === "daily"
                        ? "bg-gradient-to-r from-[#fda481] to-[#b4182d] text-white shadow-md"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    يومي
                  </button>
                  <button
                    onClick={() => setPeriod("weekly")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      period === "weekly"
                        ? "bg-gradient-to-r from-[#fda481] to-[#b4182d] text-white shadow-md"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    أسبوعي
                  </button>
                  <button
                    onClick={() => setPeriod("monthly")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      period === "monthly"
                        ? "bg-gradient-to-r from-[#fda481] to-[#b4182d] text-white shadow-md"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    شهري
                  </button>
                </div>

                {/* Metric Selector */}
                <div className="flex items-center gap-1 bg-[#0f1117] rounded-xl p-1 border border-white/10">
                  <button
                    onClick={() => setMetric("revenue")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      metric === "revenue"
                        ? "bg-gradient-to-r from-[#fda481] to-[#b4182d] text-white shadow-md"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    الإيرادات
                  </button>
                  <button
                    onClick={() => setMetric("orders")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      metric === "orders"
                        ? "bg-gradient-to-r from-[#fda481] to-[#b4182d] text-white shadow-md"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    الطلبات
                  </button>
                </div>

                {/* NEW: Comparison Toggle */}
                <button
                  onClick={() => setShowComparison((v) => !v)}
                  disabled={comparisonValue == null}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                    showComparison
                      ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                      : "bg-[#0f1117] text-gray-400 border-white/10 hover:text-white"
                  } ${comparisonValue == null ? "opacity-40 cursor-not-allowed" : ""}`}
                  title="قارن بالفترة السابقة"
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  مقارنة بالفترة السابقة
                </button>
              </div>
            </div>

            {activeChartData && activeChartData.length > 0 ? (
              <div className="h-[320px] w-full text-right" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={activeChartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="colorMetric"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#b4182d"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#fda481"
                          stopOpacity={0.0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.05)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="formattedDate"
                      stroke="#6b7280"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      dy={10}
                    />
                    <YAxis
                      stroke="#6b7280"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) =>
                        metric === "revenue" ? `${value}` : value
                      }
                    />
                    <Tooltip
                      content={
                        <CustomTooltip
                          metric={metric}
                          comparisonValue={comparisonValue}
                          showComparison={showComparison}
                        />
                      }
                      cursor={{
                        stroke: "rgba(255,255,255,0.1)",
                        strokeWidth: 1,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#b4182d"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#colorMetric)"
                    />
                    {showComparison && comparisonValue != null && (
                      <ReferenceLine
                        y={comparisonValue}
                        stroke="#fbbf24"
                        strokeDasharray="6 4"
                        strokeWidth={2}
                        label={{
                          value:
                            metric === "revenue"
                              ? `الفترة السابقة: LE ${Number(comparisonValue).toLocaleString()}`
                              : `الفترة السابقة: ${comparisonValue} طلب`,
                          position: "insideTopRight",
                          fill: "#fbbf24",
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      />
                    )}
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[320px] flex flex-col items-center justify-center text-gray-400">
                <BarChart3 className="w-16 h-16 mb-4 opacity-20" />
                <p className="text-base font-semibold mb-1">
                  لا توجد بيانات متاحة
                </p>
                <p className="text-xs text-gray-500">
                  سيتم عرض الرسم البياني فور توفر البيانات
                </p>
              </div>
            )}
          </div>

          {/* Period Summary Stats */}
          {activeSummary && (
            <div className="mt-8 pt-6 border-t border-white/5">
              <p className="text-xs text-gray-400 font-semibold mb-4 text-right">
                ملخص الفترة الحالية ({activeSummary.title})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Revenue Card */}
                <div className="bg-white/5 rounded-xl p-4 border border-white/5 hover:border-white/10 transition-colors text-right">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-400 font-medium">
                      إجمالي الإيرادات
                    </span>
                    {activeSummary.change?.revenue_change_percentage !==
                      undefined && (
                      <div
                        className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          activeSummary.change.revenue_change_percentage >= 0
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-rose-500/10 text-rose-400"
                        }`}
                      >
                        {activeSummary.change.revenue_change_percentage >= 0 ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        <span>
                          {Math.abs(
                            activeSummary.change.revenue_change_percentage,
                          ).toFixed(1)}
                          %
                        </span>
                      </div>
                    )}
                  </div>
                  <p className="text-xl font-bold text-white">
                    LE{" "}
                    {Number(
                      activeSummary.current?.total_revenue || 0,
                    ).toLocaleString()}
                  </p>
                </div>

                {/* Orders Card */}
                <div className="bg-white/5 rounded-xl p-4 border border-white/5 hover:border-white/10 transition-colors text-right">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-400 font-medium">
                      إجمالي الطلبات
                    </span>
                    {activeSummary.change?.order_count_change_percentage !==
                      undefined && (
                      <div
                        className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          activeSummary.change.order_count_change_percentage >=
                          0
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-rose-500/10 text-rose-400"
                        }`}
                      >
                        {activeSummary.change.order_count_change_percentage >=
                        0 ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        <span>
                          {Math.abs(
                            activeSummary.change.order_count_change_percentage,
                          ).toFixed(1)}
                          %
                        </span>
                      </div>
                    )}
                  </div>
                  <p className="text-xl font-bold text-white">
                    {activeSummary.current?.order_count || 0} طلب
                  </p>
                </div>

                {/* AOV Card */}
                <div className="bg-white/5 rounded-xl p-4 border border-white/5 hover:border-white/10 transition-colors text-right">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-400 font-medium">
                      متوسط قيمة الطلب
                    </span>
                    {activeSummary.change?.aov_change_percentage !==
                      undefined && (
                      <div
                        className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          activeSummary.change.aov_change_percentage >= 0
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-rose-500/10 text-rose-400"
                        }`}
                      >
                        {activeSummary.change.aov_change_percentage >= 0 ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        <span>
                          {Math.abs(
                            activeSummary.change.aov_change_percentage,
                          ).toFixed(1)}
                          %
                        </span>
                      </div>
                    )}
                  </div>
                  <p className="text-xl font-bold text-white">
                    LE{" "}
                    {Number(
                      activeSummary.current?.average_order_value || 0,
                    ).toLocaleString(undefined, {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    })}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Top Products */}
        <div className="bg-[#1a1d29] rounded-2xl p-8 border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">أفضل المنتجات</h2>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#fda481]/20 to-[#b4182d]/20 flex items-center justify-center">
              <Package className="w-5 h-5 text-[#fda481]" />
            </div>
          </div>
          <div className="space-y-4">
            {topSellingData?.topSelling &&
            topSellingData.topSelling.length > 0 ? (
              topSellingData.topSelling.map((product, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 p-4 rounded-xl hover:bg-white/5 cursor-pointer group border border-transparent hover:border-[#fda481]/20"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#fda481]/30 to-[#b4182d]/30 flex items-center justify-center border border-white/10">
                    <Package className="w-6 h-6 text-[#fda481]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white text-sm truncate mb-1">
                      {product.product__name}
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 font-medium">
                        {product.total_sold} مُباع
                      </span>
                      <span className="text-xs text-[#fda481] font-medium">
                        • {product.volume}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-400 py-12">
                <Package className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="font-semibold">لا توجد منتجات بعد</p>
                <p className="text-sm text-gray-500 mt-1">
                  ستظهر المنتجات هنا بعد أول عملية بيع
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
