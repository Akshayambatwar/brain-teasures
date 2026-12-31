"use client";

import { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import Link from "next/link";
import Image from "next/image";
import Lottie from "lottie-react";
import successAnim from "@/public/Success.json";
import failureAnim from "@/public/Failed.json";
import BulkOrderModal from "../components/BulkOrderModal";
import Recommendations from "../components/Recommendations";

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, MAX_ALLOWED, clearCart } =
    useCart();
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [errors, setErrors] = useState({});
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shipping, setShipping] = useState(0);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data?.shipping) {
          setShipping(data.shipping);
        }
      })
      .catch((err) => {
        console.error("Failed to load shipping settings:", err);
      });
  }, []);

  const subtotal = cart.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const total = subtotal + (cart.length ? shipping : 0) - discount;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setIsApplying(true);
    setCouponError("");

    try {
      const res = await fetch("/api/validate-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, subtotal }),
      });

      const data = await res.json();

      if (res.ok) {
        setAppliedCoupon(data);
        setCouponInput("");
      } else {
        setCouponError(data.error || "Invalid coupon");
      }
    } catch {
      setCouponError("Failed to validate coupon");
    } finally {
      setIsApplying(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!customer.name.trim()) {
      newErrors.name = "Full name is required";
    }

    if (!customer.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(customer.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!customer.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[6-9]\d{9}$/.test(customer.phone)) {
      newErrors.phone = "Enter a valid 10-digit phone number";
    }

    if (!customer.address.trim()) {
      newErrors.address = "Address is required";
    }

    if (!customer.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!customer.state.trim()) {
      newErrors.state = "State is required";
    }

    if (!customer.pincode.trim()) {
      newErrors.pincode = "Pincode is required";
    } else if (!/^\d{6}$/.test(customer.pincode)) {
      newErrors.pincode = "Enter valid 6-digit pincode";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePayment = async () => {
    const isValid = validateForm();
    if (!isValid || loading) return;

    setLoading(true);
    try {
      const res = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart,
          customer,
          couponCode: appliedCoupon?.code,
        }),
      });

      if (!res.ok) {
        setPaymentStatus("failure");
        setLoading(false);
        return;
      }

      const order = await res.json();

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        order_id: order.id,

        handler: async function (response) {
          const verifyRes = await fetch("/api/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          if (verifyRes.ok) {
            setPaymentStatus("success");
            setLoading(false);
            clearCart();
          } else {
            setPaymentStatus("failure");
            setLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setPaymentStatus("failure");
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch {
      setPaymentStatus("failure");
      setLoading(false);
    }
  };

  if (!cart.length && paymentStatus !== "success") {
    return (
      <main className="flex-1 bg-light-surface py-section px-gutter-md">
        <div className="max-w-lg mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 text-center shadow-sm flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
              shopping_cart
            </span>
          </div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Your cart is empty
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Explore our spiral-bound puzzle &amp; activity workbooks to get
            started.
          </p>
          <Link
            href="/#catalog"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-DEFAULT bg-light-secondary text-light-on-secondary hover:opacity-90 transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">Browse Workbooks</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <>
      <main className="flex-1 bg-light-surface py-gutter-xl">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/#catalog"
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                arrow_back
              </span>
              <span>Continue Shopping</span>
            </Link>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Step 1 of 2 • Shipping &amp; Review
            </span>
          </div>

          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Shopping Cart &amp; Shipping
          </h1>

          {/* Balanced 2-Column Checkout Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left Column (7 cols): Cart Items + Shipping Form */}
            <div className="lg:col-span-7 flex flex-col gap-gutter-xl">
              {/* Cart Items List */}
              <section
                aria-label="Items in your cart"
                className="flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    Your Workbooks ({totalItems})
                  </h2>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Max {MAX_ALLOWED} copies per order
                  </span>
                </div>

                {cart.map((item) => (
                  <article
                    key={item._id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative w-20 h-20 rounded-md overflow-hidden shrink-0 border border-light-outline-variant bg-light-surface-container-low">
                        <Image
                          src={item.landingImage}
                          alt={item.title}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <h3 className="font-title text-title-md text-light-on-surface">
                          {item.title}
                        </h3>
                        <p className="font-label text-label-sm text-light-on-surface-variant">
                          by {item.author} • Spiral-Bound
                        </p>
                        <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                          ₹{item.price} each
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            item.quantity > 1 &&
                            updateQuantity(item._id, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-center hover:bg-light-surface-container-low cursor-pointer"
                        >
                          <span
                            className="material-symbols-outlined text-[18px]"
                            aria-hidden="true"
                          >
                            remove
                          </span>
                        </button>
                        <span className="font-mono text-title-md w-6 text-center tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (totalItems >= MAX_ALLOWED) {
                              setShowBulkModal(true);
                              return;
                            }
                            updateQuantity(item._id, item.quantity + 1);
                          }}
                          aria-label="Increase quantity"
                          className={`w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center transition-colors ${
                            totalItems >= MAX_ALLOWED
                              ? "bg-light-surface-container text-light-outline cursor-not-allowed"
                              : "bg-light-surface-container-lowest hover:bg-light-surface-container-low cursor-pointer"
                          }`}
                        >
                          <span
                            className="material-symbols-outlined text-[18px]"
                            aria-hidden="true"
                          >
                            add
                          </span>
                        </button>
                      </div>

                      <div className="text-right min-w-[72px]">
                        <p className="font-headline text-title-lg text-light-on-surface tabular-nums">
                          ₹{item.price * item.quantity}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item._id)}
                          className="font-label text-label-sm text-light-secondary hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </section>

              {/* Shipping Details Form */}
              <section
                aria-label="Shipping details"
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-gutter-md"
              >
                <div className="flex items-center gap-2.5 pb-3 border-b border-light-outline-variant">
                  <span
                    className="material-symbols-outlined text-[22px] text-light-primary"
                    aria-hidden="true"
                  >
                    local_shipping
                  </span>
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    Shipping Details
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Full Name
                    </span>
                    <input
                      type="text"
                      placeholder="e.g., Priya Sharma"
                      value={customer.name}
                      onChange={(e) => {
                        setCustomer({ ...customer, name: e.target.value });
                        setErrors({ ...errors, name: "" });
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-DEFAULT border bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant/60 font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none ${
                        errors.name
                          ? "border-light-error"
                          : "border-light-outline-variant"
                      }`}
                    />
                    {errors.name && (
                      <span className="font-label text-label-sm text-light-error">
                        {errors.name}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Email Address
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                        aria-hidden="true"
                      >
                        mail
                      </span>
                      <input
                        type="email"
                        placeholder="parent@example.com"
                        inputMode="email"
                        value={customer.email}
                        onChange={(e) => {
                          setCustomer({ ...customer, email: e.target.value });
                          setErrors({ ...errors, email: "" });
                        }}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-DEFAULT border bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant/60 font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none ${
                          errors.email
                            ? "border-light-error"
                            : "border-light-outline-variant"
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <span className="font-label text-label-sm text-light-error">
                        {errors.email}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Phone (WhatsApp updates)
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                        aria-hidden="true"
                      >
                        call
                      </span>
                      <input
                        type="tel"
                        placeholder="9876543210"
                        inputMode="numeric"
                        value={customer.phone}
                        onChange={(e) => {
                          setCustomer({ ...customer, phone: e.target.value });
                          setErrors({ ...errors, phone: "" });
                        }}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-DEFAULT border bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant/60 font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none ${
                          errors.phone
                            ? "border-light-error"
                            : "border-light-outline-variant"
                        }`}
                      />
                    </div>
                    {errors.phone && (
                      <span className="font-label text-label-sm text-light-error">
                        {errors.phone}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Street Address / Flat &amp; Building
                    </span>
                    <input
                      type="text"
                      placeholder="House no., street, landmark"
                      value={customer.address}
                      onChange={(e) => {
                        setCustomer({ ...customer, address: e.target.value });
                        setErrors({ ...errors, address: "" });
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-DEFAULT border bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant/60 font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none ${
                        errors.address
                          ? "border-light-error"
                          : "border-light-outline-variant"
                      }`}
                    />
                    {errors.address && (
                      <span className="font-label text-label-sm text-light-error">
                        {errors.address}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">
                      City
                    </span>
                    <input
                      type="text"
                      placeholder="e.g., Pune"
                      value={customer.city}
                      onChange={(e) => {
                        setCustomer({ ...customer, city: e.target.value });
                        setErrors({ ...errors, city: "" });
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-DEFAULT border bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant/60 font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none ${
                        errors.city
                          ? "border-light-error"
                          : "border-light-outline-variant"
                      }`}
                    />
                    {errors.city && (
                      <span className="font-label text-label-sm text-light-error">
                        {errors.city}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">
                      State
                    </span>
                    <input
                      type="text"
                      placeholder="e.g., Maharashtra"
                      value={customer.state}
                      onChange={(e) => {
                        setCustomer({ ...customer, state: e.target.value });
                        setErrors({ ...errors, state: "" });
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-DEFAULT border bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant/60 font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none ${
                        errors.state
                          ? "border-light-error"
                          : "border-light-outline-variant"
                      }`}
                    />
                    {errors.state && (
                      <span className="font-label text-label-sm text-light-error">
                        {errors.state}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Pincode (6 digits)
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="411001"
                      value={customer.pincode}
                      onChange={(e) => {
                        setCustomer({ ...customer, pincode: e.target.value });
                        setErrors({ ...errors, pincode: "" });
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-DEFAULT border bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant/60 font-mono text-mono-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none ${
                        errors.pincode
                          ? "border-light-error"
                          : "border-light-outline-variant"
                      }`}
                    />
                    {errors.pincode && (
                      <span className="font-label text-label-sm text-light-error">
                        {errors.pincode}
                      </span>
                    )}
                  </label>
                </div>
              </section>
            </div>

            {/* Right Column (5 cols): Sticky Order Summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-5">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Order Summary
                </h2>

                <div className="flex flex-col gap-3 pb-4 border-b border-light-outline-variant">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      Subtotal
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      ₹{subtotal}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      PAN India Shipping
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      ₹{shipping}
                    </span>
                  </div>
                  {appliedCoupon && (
                    <div className="flex items-center justify-between text-success">
                      <div className="flex items-center gap-2">
                        <span className="font-body text-body-md">
                          {appliedCoupon.type === "shipping"
                            ? "Free Delivery"
                            : `Coupon (${appliedCoupon.code})`}
                        </span>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          className="font-label text-label-sm px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <span className="font-mono text-mono-md tabular-nums">
                        -₹{discount}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-title text-title-lg text-light-on-surface">
                    Total
                  </span>
                  <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    ₹{total}
                  </span>
                </div>

                {/* Coupon Input */}
                {!appliedCoupon && (
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="coupon-input"
                      className="font-label text-label-lg text-light-on-surface"
                    >
                      Have a coupon code?
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="coupon-input"
                        type="text"
                        placeholder="Enter coupon code"
                        value={couponInput}
                        onChange={(e) =>
                          setCouponInput(e.target.value.toUpperCase())
                        }
                        className="flex-1 px-3.5 py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-md uppercase focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={isApplying || !couponInput.trim()}
                        className="px-4 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 disabled:opacity-50 transition-colors duration-state-change cursor-pointer"
                      >
                        {isApplying ? "..." : "Apply"}
                      </button>
                    </div>
                    {couponError && (
                      <p className="font-label text-label-sm text-light-error">
                        {couponError}
                      </p>
                    )}
                  </div>
                )}

                {/* Primary Payment CTA */}
                <button
                  type="button"
                  onClick={handlePayment}
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-DEFAULT bg-light-secondary text-light-on-secondary hover:opacity-90 disabled:opacity-50 transition-colors duration-state-change cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    lock
                  </span>
                  <span className="font-label text-label-lg">
                    {loading ? "Processing..." : "Proceed to Payment"}
                  </span>
                </button>

                <div className="pt-2 flex flex-col gap-2 text-center">
                  <p className="font-label text-label-sm text-light-on-surface-variant flex items-center justify-center gap-1.5">
                    <span
                      className="material-symbols-outlined text-[16px] text-success"
                      aria-hidden="true"
                    >
                      verified_user
                    </span>
                    UPI, Cards, NetBanking &amp; Wallets accepted
                  </p>
                </div>
              </div>
            </aside>
          </div>

          {/* Recommendations Section */}
          <Recommendations excludeIds={cart.map((item) => item._id)} />
        </div>
      </main>

      {/* Payment Status Modal */}
      {paymentStatus && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 max-w-md w-full text-center shadow-xl">
            {paymentStatus === "success" ? (
              <>
                <div className="w-40 mx-auto">
                  <Lottie animationData={successAnim} loop={false} />
                </div>

                <h2 className="font-headline text-headline-md mt-4 text-success">
                  Payment Successful
                </h2>

                <p className="mt-4 font-body text-body-md text-light-on-surface-variant">
                  Thank you{" "}
                  <strong className="text-light-on-surface">
                    {customer.name}
                  </strong>{" "}
                  for your purchase.
                </p>

                <p className="mt-2 font-body text-body-md text-light-on-surface-variant">
                  Your order will be delivered within{" "}
                  <strong className="text-light-on-surface">
                    5–7 business days
                  </strong>
                  .
                </p>

                <Link
                  href="/#catalog"
                  onClick={() => setPaymentStatus(null)}
                  className="mt-6 inline-flex items-center justify-center bg-success text-on-success px-6 py-2.5 rounded-DEFAULT font-label text-label-lg hover:opacity-90"
                >
                  Continue Shopping
                </Link>
              </>
            ) : (
              <>
                <div className="w-40 mx-auto">
                  <Lottie animationData={failureAnim} loop={false} />
                </div>

                <h2 className="font-headline text-headline-md mt-4 text-light-error">
                  Payment Failed
                </h2>

                <p className="mt-4 font-body text-body-md text-light-on-surface-variant">
                  Something went wrong or the payment was cancelled.
                </p>

                <p className="mt-2 font-label text-label-sm text-light-on-surface-variant">
                  Don&apos;t worry — your cart is still saved.
                </p>

                <div className="flex gap-3 mt-6 justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentStatus(null);
                      handlePayment();
                    }}
                    className="bg-light-secondary text-light-on-secondary px-6 py-2.5 rounded-DEFAULT font-label text-label-lg hover:opacity-90 cursor-pointer"
                  >
                    Retry Payment
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentStatus(null)}
                    className="border border-light-outline-variant px-6 py-2.5 rounded-DEFAULT font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <BulkOrderModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
      />
    </>
  );
}
