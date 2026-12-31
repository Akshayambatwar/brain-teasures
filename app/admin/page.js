"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Loader from "../components/Loader";

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Coupon form state
  const [couponForm, setCouponForm] = useState({
    code: "",
    type: "percentage",
    value: "",
    minOrderAmount: "",
    expiryDate: "",
  });
  const [couponSaving, setCouponSaving] = useState(false);
  const [couponFeedback, setCouponFeedback] = useState({ type: "", msg: "" });
  const [couponActionId, setCouponActionId] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        const [ordersRes, couponsRes] = await Promise.all([
          fetch("/api/admin/orders"),
          fetch("/api/admin/coupons"),
        ]);

        if (!ordersRes.ok) {
          throw new Error("Failed to fetch orders");
        }

        const ordersData = await ordersRes.json();
        const sortedOrders = ordersData.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setOrders(sortedOrders);

        if (couponsRes.ok) {
          const couponsData = await couponsRes.json();
          setCoupons(Array.isArray(couponsData) ? couponsData : []);
        }
      } catch (err) {
        console.error(err);
        setError("Something went wrong while loading dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, []);

  const handleMarkShipped = async (orderId) => {
    try {
      setActionLoading(orderId);
      const res = await fetch("/api/admin/mark-shipped", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      if (!res.ok) {
        throw new Error("Failed to update");
      }

      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, shipped: true } : o))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to mark as shipped");
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    if (couponSaving) return;

    setCouponSaving(true);
    setCouponFeedback({ type: "", msg: "" });

    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(couponForm),
      });

      const data = await res.json();
      if (!res.ok) {
        setCouponFeedback({
          type: "error",
          msg: data.error || "Failed to create coupon",
        });
        return;
      }

      setCoupons((prev) => [data, ...prev]);
      setCouponForm({
        code: "",
        type: "percentage",
        value: "",
        minOrderAmount: "",
        expiryDate: "",
      });
      setCouponFeedback({
        type: "success",
        msg: `Coupon "${data.code}" created and active!`,
      });
    } catch {
      setCouponFeedback({
        type: "error",
        msg: "Network error while creating coupon.",
      });
    } finally {
      setCouponSaving(false);
    }
  };

  const handleToggleCoupon = async (coupon) => {
    try {
      setCouponActionId(coupon._id);
      const res = await fetch("/api/admin/coupons", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          couponId: coupon._id,
          active: !coupon.active,
        }),
      });
      if (res.ok) {
        setCoupons((prev) =>
          prev.map((c) =>
            c._id === coupon._id ? { ...c, active: !c.active } : c
          )
        );
      }
    } finally {
      setCouponActionId(null);
    }
  };

  const handleDeleteCoupon = async (couponId) => {
    try {
      setCouponActionId(couponId);
      const res = await fetch("/api/admin/coupons", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponId }),
      });
      if (res.ok) {
        setCoupons((prev) => prev.filter((c) => c._id !== couponId));
      }
    } finally {
      setCouponActionId(null);
    }
  };

  const totalOrders = orders.length;
  const shippedCount = orders.filter((o) => o.shipped).length;
  const pendingCount = orders.filter((o) => !o.shipped).length;
  const totalRevenue = orders.reduce(
    (sum, o) =>
      sum +
      (o.status === "paid" || o.status === "shipped" || o.shipped
        ? Number(o.total) || 0
        : 0),
    0
  );

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "shipped" && order.shipped) ||
      (statusFilter === "pending" && !order.shipped);

    const term = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !term ||
      order.razorpayOrderId?.toLowerCase().includes(term) ||
      order.customer?.name?.toLowerCase().includes(term) ||
      order.customer?.email?.toLowerCase().includes(term) ||
      order.customer?.phone?.toLowerCase().includes(term);

    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-light-surface">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col">
      {/* Dedicated Admin Sub-Header */}
      <div className="bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-headline text-title-md text-light-on-surface">
              Brain Teasers
            </span>
            <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-surface-variant text-light-primary">
              Admin Console
            </span>

            <div className="hidden sm:flex items-center gap-1 ml-3 pl-3 border-l border-light-outline-variant">
              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                className={`px-3 py-1.5 rounded-DEFAULT font-label text-label-lg cursor-pointer transition-colors ${
                  activeTab === "orders"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:bg-light-surface-container-low"
                }`}
              >
                Orders ({totalOrders})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("coupons")}
                className={`px-3 py-1.5 rounded-DEFAULT font-label text-label-lg cursor-pointer transition-colors ${
                  activeTab === "coupons"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:bg-light-surface-container-low"
                }`}
              >
                Coupons ({coupons.length})
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg transition-colors duration-state-change"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                storefront
              </span>
              <span className="hidden sm:inline">View Storefront</span>
            </Link>
            <Link
              href="/admin-login"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-DEFAULT bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high font-label text-label-lg transition-colors duration-state-change"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                logout
              </span>
              <span className="hidden sm:inline">Log Out</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Tab Bar */}
      <div className="sm:hidden bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md py-2 flex gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`flex-1 py-2 rounded-DEFAULT font-label text-label-lg cursor-pointer ${
            activeTab === "orders"
              ? "bg-light-primary text-light-on-primary"
              : "bg-light-surface-container-low text-light-on-surface"
          }`}
        >
          Orders ({totalOrders})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("coupons")}
          className={`flex-1 py-2 rounded-DEFAULT font-label text-label-lg cursor-pointer ${
            activeTab === "coupons"
              ? "bg-light-primary text-light-on-primary"
              : "bg-light-surface-container-low text-light-on-surface"
          }`}
        >
          Coupons ({coupons.length})
        </button>
      </div>

      <main className="flex-1 py-gutter-xl">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-xl">
          {error && (
            <div className="p-4 rounded-lg bg-light-error-container text-light-on-error-container font-label text-label-lg">
              {error}
            </div>
          )}

          {activeTab === "orders" ? (
            <>
              {/* Page Title */}
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Orders Dashboard
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Track incoming orders, inspect book quantities, and update
                  dispatch status.
                </p>
              </div>

              {/* 4-Card KPI Summary Strip */}
              <section
                aria-label="Order summary metrics"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"
              >
                <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      Total Orders
                    </p>
                    <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
                      {totalOrders}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[22px]"
                      aria-hidden="true"
                    >
                      receipt_long
                    </span>
                  </div>
                </article>

                <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      Pending Shipment
                    </p>
                    <p className="font-headline text-headline-md text-light-tertiary tabular-nums mt-1">
                      {pendingCount}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-md bg-light-tertiary-container text-light-on-tertiary-container flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[22px]"
                      aria-hidden="true"
                    >
                      schedule
                    </span>
                  </div>
                </article>

                <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      Shipped
                    </p>
                    <p className="font-headline text-headline-md text-success tabular-nums mt-1">
                      {shippedCount}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-md bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[22px]"
                      aria-hidden="true"
                    >
                      local_shipping
                    </span>
                  </div>
                </article>

                <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      Paid Revenue
                    </p>
                    <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
                      ₹{totalRevenue.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[22px]"
                      aria-hidden="true"
                    >
                      payments
                    </span>
                  </div>
                </article>
              </section>

              {/* Search & Status Filter Toolbar + Table */}
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-sm">
                <div className="p-4 border-b border-light-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div
                    role="tablist"
                    aria-label="Filter orders by status"
                    className="flex flex-wrap items-center gap-2"
                  >
                    {[
                      { id: "all", label: `All (${totalOrders})` },
                      { id: "pending", label: `Pending (${pendingCount})` },
                      { id: "shipped", label: `Shipped (${shippedCount})` },
                    ].map((tab) => {
                      const active = statusFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setStatusFilter(tab.id)}
                          className={
                            active
                              ? "px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change cursor-pointer"
                              : "px-3.5 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg transition-colors duration-state-change cursor-pointer"
                          }
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative flex items-center w-full md:w-80">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    >
                      search
                    </span>
                    <input
                      type="search"
                      placeholder="Search name, email, phone, or ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant/60 font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                        <th className="py-3.5 px-4 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                          Order &amp; Date
                        </th>
                        <th className="py-3.5 px-4 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                          Customer
                        </th>
                        <th className="py-3.5 px-4 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                          Delivery Address
                        </th>
                        <th className="py-3.5 px-4 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                          Status
                        </th>
                        <th className="py-3.5 px-4 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right">
                          Total
                        </th>
                        <th className="py-3.5 px-4 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-light-outline-variant">
                      {filteredOrders.map((order) => {
                        const addressText = [
                          order.customer?.address,
                          order.customer?.city,
                          order.customer?.state,
                          order.customer?.pincode,
                        ]
                          .filter(Boolean)
                          .join(", ");

                        return (
                          <tr
                            key={order._id}
                            className="hover:bg-light-surface-container-low/50 transition-colors duration-state-change"
                          >
                            <td className="py-4 px-4 align-top">
                              <p className="font-mono text-mono-md text-light-on-surface">
                                {order.razorpayOrderId}
                              </p>
                              <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums mt-0.5">
                                {new Date(order.createdAt).toLocaleString(
                                  "en-IN"
                                )}
                              </p>
                            </td>

                            <td className="py-4 px-4 align-top">
                              <p className="font-title text-title-md text-light-on-surface">
                                {order.customer?.name}
                              </p>
                              <p className="font-body text-body-md text-light-on-surface-variant">
                                {order.customer?.email}
                              </p>
                              <p className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                                {order.customer?.phone}
                              </p>
                            </td>

                            <td className="py-4 px-4 align-top max-w-xs">
                              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                                {addressText}
                              </p>
                            </td>

                            <td className="py-4 px-4 align-top">
                              <div className="flex flex-col gap-1 items-start">
                                {order.shipped ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                                    <span
                                      className="material-symbols-outlined text-[14px]"
                                      aria-hidden="true"
                                    >
                                      check_circle
                                    </span>
                                    Shipped
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-tertiary-container text-light-on-tertiary-container font-label text-label-sm">
                                    <span
                                      className="material-symbols-outlined text-[14px]"
                                      aria-hidden="true"
                                    >
                                      schedule
                                    </span>
                                    Pending
                                  </span>
                                )}
                                <span
                                  className={`font-label text-label-sm ${
                                    order.status === "paid" ||
                                    order.status === "shipped" ||
                                    order.shipped
                                      ? "text-success"
                                      : "text-light-on-surface-variant"
                                  }`}
                                >
                                  {order.status === "paid" ||
                                  order.status === "shipped" ||
                                  order.shipped
                                    ? "Payment: Paid"
                                    : `Payment: ${order.status}`}
                                </span>
                              </div>
                            </td>

                            <td className="py-4 px-4 align-top text-right">
                              <span className="font-headline text-title-md text-light-on-surface tabular-nums">
                                ₹{order.total}
                              </span>
                            </td>

                            <td className="py-4 px-4 align-top text-right">
                              <div className="inline-flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedOrder(order);
                                    setShowModal(true);
                                  }}
                                  className="px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-sm cursor-pointer"
                                >
                                  View
                                </button>

                                {!order.shipped && (
                                  <button
                                    type="button"
                                    onClick={() => handleMarkShipped(order._id)}
                                    disabled={
                                      order.status !== "paid" ||
                                      actionLoading === order._id
                                    }
                                    className={`px-3 py-1.5 rounded-DEFAULT font-label text-label-sm transition-colors ${
                                      order.status === "paid"
                                        ? "bg-light-primary text-light-on-primary hover:opacity-90 cursor-pointer"
                                        : "bg-light-surface-container text-light-outline cursor-not-allowed opacity-70"
                                    }`}
                                  >
                                    {actionLoading === order._id
                                      ? "Updating..."
                                      : "Mark Shipped"}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                      {filteredOrders.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="text-center py-8 font-body text-body-md text-light-on-surface-variant"
                          >
                            No orders found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : (
            /* COUPONS TAB */
            <>
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Coupons Management
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Create discount codes, free shipping offers, or temporary ₹1
                  test coupons and manage active status.
                </p>
              </div>

              {/* Create Coupon Form */}
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-5">
                <div className="flex items-center gap-2.5 pb-3 border-b border-light-outline-variant">
                  <span
                    className="material-symbols-outlined text-[22px] text-light-primary"
                    aria-hidden="true"
                  >
                    sell
                  </span>
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    Create New Coupon
                  </h2>
                </div>

                <form
                  onSubmit={handleCreateCoupon}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
                >
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Coupon Code
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="e.g., BRAIN10"
                      value={couponForm.code}
                      onChange={(e) =>
                        setCouponForm({
                          ...couponForm,
                          code: e.target.value.toUpperCase(),
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-md uppercase focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Discount Type
                    </span>
                    <select
                      value={couponForm.type}
                      onChange={(e) =>
                        setCouponForm({ ...couponForm, type: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (₹)</option>
                      <option value="shipping">Free Shipping</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">
                      {couponForm.type === "percentage"
                        ? "Discount (%)"
                        : couponForm.type === "fixed"
                        ? "Discount (₹)"
                        : "Value (Auto)"}
                    </span>
                    <input
                      type="number"
                      min="1"
                      max={couponForm.type === "percentage" ? "100" : undefined}
                      disabled={couponForm.type === "shipping"}
                      required={couponForm.type !== "shipping"}
                      placeholder={
                        couponForm.type === "shipping" ? "Free" : "e.g., 10"
                      }
                      value={
                        couponForm.type === "shipping" ? "" : couponForm.value
                      }
                      onChange={(e) =>
                        setCouponForm({ ...couponForm, value: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-md disabled:bg-light-surface-container focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Min Order (₹, opt)
                    </span>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={couponForm.minOrderAmount}
                      onChange={(e) =>
                        setCouponForm({
                          ...couponForm,
                          minOrderAmount: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Expiry Date (opt)
                    </span>
                    <input
                      type="date"
                      value={couponForm.expiryDate}
                      onChange={(e) =>
                        setCouponForm({
                          ...couponForm,
                          expiryDate: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    />
                  </label>

                  <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div>
                      {couponFeedback.msg && (
                        <p
                          className={`font-label text-label-sm ${
                            couponFeedback.type === "error"
                              ? "text-light-error"
                              : "text-success"
                          }`}
                        >
                          {couponFeedback.msg}
                        </p>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={couponSaving}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary hover:opacity-90 disabled:opacity-50 font-label text-label-lg cursor-pointer"
                    >
                      <span
                        className="material-symbols-outlined text-[18px]"
                        aria-hidden="true"
                      >
                        add_circle
                      </span>
                      <span>
                        {couponSaving ? "Creating..." : "Create Coupon"}
                      </span>
                    </button>
                  </div>
                </form>
              </section>

              {/* All Coupons Table */}
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-sm">
                <div className="p-4 border-b border-light-outline-variant flex items-center justify-between">
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    All Coupons ({coupons.length})
                  </h2>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                        <th className="py-3.5 px-4 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                          Code
                        </th>
                        <th className="py-3.5 px-4 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                          Discount
                        </th>
                        <th className="py-3.5 px-4 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                          Min Order
                        </th>
                        <th className="py-3.5 px-4 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                          Expiry
                        </th>
                        <th className="py-3.5 px-4 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                          Status
                        </th>
                        <th className="py-3.5 px-4 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-light-outline-variant">
                      {coupons.map((coupon) => (
                        <tr
                          key={coupon._id}
                          className="hover:bg-light-surface-container-low/50 transition-colors"
                        >
                          <td className="py-4 px-4">
                            <span className="font-mono text-mono-md px-2.5 py-1 rounded-sm bg-light-surface-container text-light-on-surface">
                              {coupon.code}
                            </span>
                          </td>
                          <td className="py-4 px-4 font-body text-body-md text-light-on-surface">
                            {coupon.type === "percentage"
                              ? `${coupon.value}% Off`
                              : coupon.type === "fixed"
                              ? `₹${coupon.value} Off`
                              : "Free Shipping"}
                          </td>
                          <td className="py-4 px-4 font-mono text-body-md text-light-on-surface-variant tabular-nums">
                            {coupon.minOrderAmount
                              ? `₹${coupon.minOrderAmount}`
                              : "None"}
                          </td>
                          <td className="py-4 px-4 font-body text-body-md text-light-on-surface-variant tabular-nums">
                            {coupon.expiryDate
                              ? new Date(coupon.expiryDate).toLocaleDateString(
                                  "en-IN"
                                )
                              : "No expiry"}
                          </td>
                          <td className="py-4 px-4">
                            {coupon.active ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                                Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container-high text-light-on-surface-variant font-label text-label-sm">
                                Paused
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              <button
                                type="button"
                                disabled={couponActionId === coupon._id}
                                onClick={() => handleToggleCoupon(coupon)}
                                className="px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-sm cursor-pointer disabled:opacity-50"
                              >
                                {coupon.active ? "Pause" : "Activate"}
                              </button>
                              <button
                                type="button"
                                disabled={couponActionId === coupon._id}
                                onClick={() => handleDeleteCoupon(coupon._id)}
                                className="px-3 py-1.5 rounded-DEFAULT bg-light-error-container text-light-on-error-container hover:opacity-90 font-label text-label-sm cursor-pointer disabled:opacity-50"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {coupons.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="text-center py-8 font-body text-body-md text-light-on-surface-variant"
                          >
                            No coupons created yet. Use the form above to add
                            one.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      </main>

      {/* Order Details Modal */}
      {showModal && selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-on-surface/50"
        >
          <div className="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-lg overflow-hidden flex flex-col">
            <header className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between gap-4">
              <div>
                <h2
                  id="modal-title"
                  className="font-headline text-title-lg text-light-on-surface"
                >
                  Order Details
                </h2>
                <p className="font-mono text-label-sm text-light-on-surface-variant">
                  {selectedOrder.razorpayOrderId} •{" "}
                  {new Date(selectedOrder.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-light-surface-container-low text-light-on-surface-variant cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </header>

            <div className="p-6 flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Customer
                  </p>
                  <p className="font-title text-title-md text-light-on-surface">
                    {selectedOrder.customer?.name}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {selectedOrder.customer?.email} •{" "}
                    {selectedOrder.customer?.phone}
                  </p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Shipping Address
                  </p>
                  <p className="font-body text-body-md text-light-on-surface text-pretty">
                    {[
                      selectedOrder.customer?.address,
                      selectedOrder.customer?.city,
                      selectedOrder.customer?.state,
                      selectedOrder.customer?.pincode,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="font-title text-title-md text-light-on-surface">
                  Ordered Workbooks
                </h3>
                <ul className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-lg bg-light-surface-container-lowest">
                  {selectedOrder.items?.map((item, index) => (
                    <li
                      key={index}
                      className="px-4 py-3 flex items-center justify-between gap-4 font-body text-body-md text-light-on-surface"
                    >
                      <span>{item.title}</span>
                      <span className="font-mono text-mono-md tabular-nums">
                        Qty: {item.quantity}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="font-title text-title-md text-light-on-surface">
                  Order Total (incl. shipping)
                </span>
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  ₹{selectedOrder.total}
                </span>
              </div>
            </div>

            <footer className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container font-label text-label-lg cursor-pointer"
              >
                Close
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
