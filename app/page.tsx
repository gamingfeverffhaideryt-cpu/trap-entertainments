"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Ticket,
  ShieldCheck,
  ArrowUpRight,
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  Bell,
  Heart,
  CreditCard,
  Smartphone,
  X,
  ChevronRight,
  Flag,
} from "lucide-react";

type Category =
  | "Concerts"
  | "Music Festivals"
  | "Nightlife"
  | "DJ Events"
  | "Sports"
  | "Comedy & Entertainment";

type VerificationStatus = "VERIFIED" | "PENDING_VERIFICATION" | "REJECTED";

interface TicketListing {
  id: string;
  eventId: string;
  sellerName: string;
  tier: string;
  section: string;
  quantity: number;
  originalPrice: number;
  askingPrice: number;
  verificationStatus: VerificationStatus;
  proofFileName: string;
  transferMethod: string;
  reported?: boolean;
  reportReason?: string;
}

interface EventItem {
  id: string;
  title: string;
  artist: string;
  category: Category;
  date: string;
  dateFilter: "This Week" | "This Month" | "Next Month";
  time: string;
  venue: string;
  city: string;
  originalPrice: number;
  badgeText: string;
  description: string;
}

interface OrderRecord {
  id: string;
  eventTitle: string;
  tier: string;
  quantity: number;
  totalPaid: number;
  date: string;
  status: "CONFIRMED" | "TRANSFERRED";
}

interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
}

type ActiveTab = "home" | "explore" | "event-detail" | "account" | "trust";

const CATEGORIES: ("All" | Category)[] = [
  "All",
  "Concerts",
  "Music Festivals",
  "Nightlife",
  "DJ Events",
  "Sports",
  "Comedy & Entertainment",
];

const EVENTS_STORAGE_KEY = "tixora_owner_events_v2";
const LISTINGS_STORAGE_KEY = "tixora_owner_listings_v2";
const ORDERS_STORAGE_KEY = "tixora_owner_orders_v2";

export default function TixoraMarketplace() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [events, setEvents] = useState<EventItem[]>([]);
  const [listings, setListings] = useState<TicketListing[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [hydrated, setHydrated] = useState<boolean>(false);

  const [savedEventIds, setSavedEventIds] = useState<string[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Search & Explore Filter State
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedCity, setSelectedCity] = useState<string>("All");
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(25000);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);

  // Checkout Modal State
  const [checkoutListingId, setCheckoutListingId] = useState<string | null>(
    null
  );
  const [checkoutQty, setCheckoutQty] = useState<number>(1);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card">("upi");
  const [paymentProcessing, setPaymentProcessing] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(
    null
  );

  // Report Modal State
  const [reportTargetId, setReportTargetId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<string>(
    "Suspected duplicate barcode / unverified pass"
  );

  useEffect(() => {
    try {
      const rawEvents = window.localStorage.getItem(EVENTS_STORAGE_KEY);
      if (rawEvents) {
        const parsedEvents = JSON.parse(rawEvents) as EventItem[];
        if (Array.isArray(parsedEvents)) {
          setEvents(parsedEvents);
          if (parsedEvents.length > 0) {
            setSelectedEventId(parsedEvents[0].id);
          }
        }
      }
      const rawListings = window.localStorage.getItem(LISTINGS_STORAGE_KEY);
      if (rawListings) {
        const parsedListings = JSON.parse(rawListings) as TicketListing[];
        if (Array.isArray(parsedListings)) {
          setListings(parsedListings);
        }
      }
      const rawOrders = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      if (rawOrders) {
        const parsedOrders = JSON.parse(rawOrders) as OrderRecord[];
        if (Array.isArray(parsedOrders)) {
          setOrders(parsedOrders);
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
      window.localStorage.setItem(
        LISTINGS_STORAGE_KEY,
        JSON.stringify(listings)
      );
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage write errors
    }
  }, [events, listings, orders, hydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const cityOptions = useMemo(() => {
    return Array.from(
      new Set(events.map((e) => e.city.trim()).filter(Boolean))
    );
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.artist.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.city.toLowerCase().includes(q);

      const matchesCat =
        selectedCategory === "All" || ev.category === selectedCategory;
      const matchesCity =
        selectedCity === "All" ||
        ev.city.toLowerCase() === selectedCity.toLowerCase();
      const matchesDate =
        selectedDateFilter === "All" || ev.dateFilter === selectedDateFilter;

      const eventListings = listings.filter((l) => l.eventId === ev.id);
      const lowestPrice =
        eventListings.length > 0
          ? Math.min(...eventListings.map((l) => l.askingPrice))
          : ev.originalPrice;

      const matchesPrice = lowestPrice <= maxPrice;
      const hasVerified = eventListings.some(
        (l) => l.verificationStatus === "VERIFIED" && l.quantity > 0
      );
      const matchesVerified = !verifiedOnly || hasVerified;

      return (
        matchesQuery &&
        matchesCat &&
        matchesCity &&
        matchesDate &&
        matchesPrice &&
        matchesVerified
      );
    });
  }, [
    events,
    listings,
    searchQuery,
    selectedCategory,
    selectedCity,
    selectedDateFilter,
    maxPrice,
    verifiedOnly,
  ]);

  const activeEvent =
    events.find((e) => e.id === selectedEventId) || events[0] || null;

  const activeEventListings = activeEvent
    ? listings.filter((l) => l.eventId === activeEvent.id && l.quantity > 0)
    : [];

  const checkoutListing = useMemo(() => {
    if (!checkoutListingId) return null;
    return listings.find((l) => l.id === checkoutListingId) || null;
  }, [checkoutListingId, listings]);

  const reportTarget = useMemo(() => {
    if (!reportTargetId) return null;
    return listings.find((l) => l.id === reportTargetId) || null;
  }, [reportTargetId, listings]);

  const openEventDetails = (eventId: string) => {
    setSelectedEventId(eventId);
    setActiveTab("event-detail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleSaveEvent = (eventId: string) => {
    const alreadySaved = savedEventIds.includes(eventId);
    setSavedEventIds((prev) =>
      alreadySaved ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
    showToast(
      alreadySaved ? "Removed from Saved Events" : "Saved to your watchlist"
    );
  };

  const startCheckout = (listing: TicketListing) => {
    if (listing.verificationStatus !== "VERIFIED") {
      showToast("Only verified passes can be purchased.");
      return;
    }
    if (listing.quantity < 1) {
      showToast("This listing is sold out.");
      return;
    }
    setCheckoutListingId(listing.id);
    setCheckoutQty(1);
    setConfirmedOrder(null);
    setPaymentProcessing(false);
  };

  const handleConfirmPayment = () => {
    if (!checkoutListing || paymentProcessing) return;

    const latest = listings.find((l) => l.id === checkoutListing.id);
    if (
      !latest ||
      latest.verificationStatus !== "VERIFIED" ||
      latest.quantity < 1
    ) {
      showToast("Listing is no longer available.");
      setCheckoutListingId(null);
      return;
    }

    const validQty = Math.min(Math.max(1, checkoutQty), latest.quantity);
    setPaymentProcessing(true);

    setTimeout(() => {
      const subtotal = latest.askingPrice * validQty;
      const serviceFee = Math.round(subtotal * 0.08);
      const gst = Math.round(serviceFee * 0.18);
      const totalPaid = subtotal + serviceFee + gst;

      const eventObj = events.find((e) => e.id === latest.eventId);

      const order: OrderRecord = {
        id: `TXR-${Math.floor(10000 + Math.random() * 90000)}`,
        eventTitle: eventObj ? eventObj.title : "Event Pass",
        tier: latest.tier,
        quantity: validQty,
        totalPaid,
        date: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        status: "CONFIRMED",
      };

      setOrders((prev) => [order, ...prev]);
      setListings((prev) =>
        prev.map((item) =>
          item.id === latest.id
            ? { ...item, quantity: Math.max(0, item.quantity - validQty) }
            : item
        )
      );
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: "Order Confirmed",
          message: `Order ${order.id} for ${order.eventTitle} is confirmed.`,
          time: "Just now",
          unread: true,
        },
        ...prev,
      ]);

      setPaymentProcessing(false);
      setConfirmedOrder(order);
      showToast("Payment confirmed! Order added to My Purchases.");
    }, 700);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    setListings((prev) =>
      prev.map((l) =>
        l.id === reportTarget.id
          ? { ...l, reported: true, reportReason }
          : l
      )
    );
    setReportTargetId(null);
    showToast("Listing reported for review.");
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="min-h-screen bg-[#07080b] text-zinc-100 font-sans selection:bg-sky-200 selection:text-slate-950">
      <style jsx global>{`
        @keyframes tixoraSmoothIn {
          from {
            opacity: 0;
            transform: translateY(16px) scale(0.99);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes chromeSheen {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
        .apple-enter {
          animation: tixoraSmoothIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .chrome-text {
          background: linear-gradient(
            120deg,
            #ffffff 0%,
            #e2e8f0 24%,
            #bae6fd 46%,
            #f8fafc 65%,
            #94a3b8 85%,
            #ffffff 100%
          );
          background-size: 220% 220%;
          animation: chromeSheen 9s ease infinite;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .chrome-pill {
          background: linear-gradient(
            180deg,
            #ffffff 0%,
            #e2e8f0 52%,
            #cbd5e1 100%
          );
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95),
            0 10px 28px -6px rgba(186, 230, 253, 0.35);
        }
        .silver-card {
          background: linear-gradient(
            160deg,
            rgba(30, 34, 42, 0.9) 0%,
            rgba(15, 17, 22, 0.95) 55%,
            rgba(10, 11, 15, 0.98) 100%
          );
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18),
            inset 0 -1px 0 rgba(148, 163, 184, 0.08),
            0 22px 50px -16px rgba(0, 0, 0, 0.9);
          transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1),
            border-color 0.35s cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .silver-card:hover {
          transform: translateY(-5px);
          border-color: rgba(186, 230, 253, 0.42);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3),
            0 30px 65px -16px rgba(2, 132, 199, 0.18);
        }
      `}</style>

      {/* TOAST */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-sky-200/35 bg-slate-900/90 px-5 py-3.5 text-xs sm:text-sm font-medium text-white shadow-2xl backdrop-blur-2xl apple-enter">
          <span className="h-2 w-2 rounded-full bg-sky-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#07080b]/75 backdrop-blur-2xl transition-all duration-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5">
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className="flex items-center gap-3.5 text-left group"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-600/60 bg-gradient-to-br from-slate-800 via-slate-900 to-black p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition-transform duration-300 group-hover:scale-105">
              <img
                src="/img-2336.png"
                alt="TIXORA chrome emblem"
                className="h-full w-full object-contain drop-shadow-[0_2px_6px_rgba(255,255,255,0.25)]"
              />
            </div>
            <div>
              <span className="text-xl font-black tracking-[0.22em] chrome-text">
                TIXORA
              </span>
              <span className="hidden lg:inline-block ml-3 text-[11px] uppercase tracking-widest text-slate-400">
                Missed the drop? Get back in.
              </span>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1 rounded-full border border-slate-800 bg-slate-950/90 p-1">
            {[
              { id: "home", label: "Home" },
              { id: "explore", label: "Explore Events" },
              { id: "trust", label: "Trust & Safety" },
              { id: "account", label: "Account" },
            ].map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveTab(nav.id as ActiveTab)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 ${
                  activeTab === nav.id
                    ? "chrome-pill text-slate-950 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {nav.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => {
              setNotifications((prev) =>
                prev.map((n) => ({ ...n, unread: false }))
              );
              setActiveTab("account");
            }}
            className="relative rounded-full border border-slate-800 bg-slate-900/80 p-2.5 text-slate-300 hover:border-sky-300/50 hover:text-white transition-all duration-300"
            title="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full chrome-pill text-[10px] font-black text-slate-950">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex md:hidden items-center gap-1.5 overflow-x-auto border-t border-slate-800/70 px-4 py-2.5">
          {[
            { id: "home", label: "Home" },
            { id: "explore", label: "Explore" },
            { id: "trust", label: "Safety" },
            { id: "account", label: "Account" },
          ].map((nav) => (
            <button
              key={nav.id}
              type="button"
              onClick={() => setActiveTab(nav.id as ActiveTab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300 ${
                activeTab === nav.id
                  ? "chrome-pill text-slate-950 font-bold"
                  : "bg-slate-900 text-slate-400"
              }`}
            >
              {nav.label}
            </button>
          ))}
        </div>
      </header>

      {/* ==========================================
          VIEW 1: HOMEPAGE
      ========================================== */}
      {activeTab === "home" && (
        <main key="home" className="apple-enter">
          <section className="relative overflow-hidden border-b border-slate-800/80">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-[440px] w-[820px] rounded-full bg-gradient-to-b from-sky-300/15 via-slate-300/10 to-transparent blur-3xl"
            />

            <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24">
              <div className="grid gap-10 lg:grid-cols-12 items-center">
                <div className="lg:col-span-8 space-y-6">
                  <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/25 bg-slate-900/85 px-4 py-1.5 text-xs font-semibold tracking-wider text-sky-100 backdrop-blur-md">
                    <ShieldCheck className="h-4 w-4 text-sky-300" />
                    <span>100% Genuine Verified Passes</span>
                  </div>

                  <h1 className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tighter leading-[0.95]">
                    THE SHOW <br />
                    ISN&apos;T <span className="chrome-text italic">OVER.</span>
                  </h1>

                  <p className="text-base sm:text-xl text-slate-300/90 max-w-2xl font-normal leading-relaxed">
                    Find tickets to the events everyone else missed out on.
                  </p>

                  <div className="pt-2 max-w-2xl">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl border border-slate-700/80 bg-slate-950/90 p-2 shadow-2xl focus-within:border-sky-300/70 transition-all duration-300">
                      <div className="flex items-center flex-1 px-3 py-2">
                        <Search className="h-5 w-5 text-sky-300 mr-3 shrink-0" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") setActiveTab("explore");
                          }}
                          placeholder="Search by event, artist, venue, or city..."
                          className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-slate-500 outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("explore")}
                        className="rounded-xl chrome-pill px-6 py-3 text-xs sm:text-sm font-black uppercase tracking-wider text-slate-950 hover:brightness-105 active:scale-[0.99] transition-all duration-300"
                      >
                        Search Drops
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("explore")}
                      className="inline-flex items-center gap-2 rounded-full chrome-pill px-7 py-3.5 text-xs sm:text-sm font-black uppercase tracking-wider text-slate-950 hover:brightness-105 active:scale-[0.99] transition-all duration-300"
                    >
                      <span>Browse Events</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("trust")}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950/80 px-7 py-3.5 text-xs sm:text-sm font-semibold tracking-wide text-slate-200 hover:border-sky-300/60 hover:text-white transition-all duration-300"
                    >
                      <span>Trust &amp; Safety</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-4 flex justify-center">
                  <div className="relative flex h-56 w-56 sm:h-64 sm:w-64 items-center justify-center rounded-full border border-sky-200/20 bg-gradient-to-b from-slate-800/70 via-slate-950 to-black p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_25px_70px_-15px_rgba(56,189,248,0.22)] transition-transform duration-700 hover:scale-[1.03]">
                    <img
                      src="/img-2336.png"
                      alt="TIXORA 3D chrome mark"
                      className="h-full w-full object-contain drop-shadow-[0_10px_24px_rgba(255,255,255,0.25)]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-sky-300/80">
                  Chrome Edition
                </p>
                <h2 className="text-3xl sm:text-4xl font-black tracking-tight mt-1 chrome-text">
                  Featured Drops ({events.length})
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("explore")}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-sky-200 transition-colors"
              >
                <span>Explore All</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {events.length === 0 ? (
              <div className="rounded-3xl border border-slate-800 silver-card p-10 text-center space-y-4">
                <p className="text-lg font-black text-white">
                  No events available right now
                </p>
                <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                  Check back soon for upcoming verified concert, festival, and
                  event releases.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-3">
                {events.slice(0, 3).map((ev) => {
                  const evListings = listings.filter(
                    (l) =>
                      l.eventId === ev.id &&
                      l.verificationStatus === "VERIFIED" &&
                      l.quantity > 0
                  );
                  const lowestResale =
                    evListings.length > 0
                      ? Math.min(...evListings.map((l) => l.askingPrice))
                      : ev.originalPrice;
                  const totalQty = evListings.reduce(
                    (acc, cur) => acc + cur.quantity,
                    0
                  );

                  return (
                    <div
                      key={ev.id}
                      onClick={() => openEventDetails(ev.id)}
                      className="group cursor-pointer rounded-3xl border border-slate-800 silver-card overflow-hidden flex flex-col justify-between"
                    >
                      <div className="relative h-64 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-6 flex flex-col justify-between border-b border-slate-800 overflow-hidden">
                        <div className="flex items-center justify-between z-10">
                          <span className="rounded-full bg-slate-950/80 border border-sky-200/20 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-sky-100 backdrop-blur-md">
                            {ev.badgeText}
                          </span>
                        </div>

                        <div className="z-10">
                          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                            {ev.artist}
                          </p>
                          <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1 group-hover:chrome-text transition-all duration-300">
                            {ev.title}
                          </h3>
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-sky-300" />
                            {ev.date}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-sky-300" />
                            {ev.city}
                          </span>
                        </div>

                        <div className="pt-3 border-t border-slate-800 flex items-end justify-between">
                          <div>
                            <span className="text-[11px] text-slate-500 line-through block">
                              MRP ₹{ev.originalPrice.toLocaleString("en-IN")}
                            </span>
                            <span className="text-xl font-black text-white">
                              ₹{lowestResale.toLocaleString("en-IN")}
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="block text-xs font-bold text-sky-200">
                              {totalQty} verified left
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {ev.venue}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      )}

      {/* ==========================================
          VIEW 2: EXPLORE EVENTS
      ========================================== */}
      {activeTab === "explore" && (
        <main
          key="explore"
          className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8 apple-enter"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-sky-300/80">
                Event Discovery
              </p>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight mt-1 chrome-text">
                Explore Events
              </h1>
            </div>

            <div className="flex items-center rounded-full border border-slate-800 bg-slate-950 px-4 py-2.5 w-full md:w-80 focus-within:border-sky-300/60 transition-all duration-300">
              <Search className="h-4 w-4 text-slate-400 mr-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter event, artist, venue..."
                className="w-full bg-transparent text-sm text-white outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap transition-all duration-300 ${
                  selectedCategory === cat
                    ? "chrome-pill text-slate-950 font-bold"
                    : "border border-slate-800 bg-slate-950 text-slate-400 hover:text-white hover:border-slate-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 rounded-3xl border border-slate-800 silver-card p-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                City
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-semibold text-white outline-none focus:border-sky-300/60"
              >
                <option value="All">All Cities</option>
                {cityOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Date Window
              </label>
              <select
                value={selectedDateFilter}
                onChange={(e) => setSelectedDateFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-semibold text-white outline-none focus:border-sky-300/60"
              >
                <option value="All">Any Date</option>
                <option value="This Week">This Week</option>
                <option value="This Month">This Month</option>
                <option value="Next Month">Next Month</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Max Price: ₹{maxPrice.toLocaleString("en-IN")}
              </label>
              <input
                type="range"
                min={500}
                max={25000}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-sky-300 mt-1.5"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setVerifiedOnly(!verifiedOnly)}
                className={`w-full flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-300 ${
                  verifiedOnly
                    ? "border-sky-300/70 bg-sky-300/15 text-white"
                    : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
                }`}
              >
                <ShieldCheck className="h-4 w-4 text-sky-300" />
                <span>Verified Passes Only</span>
              </button>
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="rounded-3xl border border-slate-800 silver-card p-10 text-center text-xs sm:text-sm text-slate-400">
              No matching events found.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((ev) => {
                const evListings = listings.filter((l) => l.eventId === ev.id);
                const verifiedListings = evListings.filter(
                  (l) => l.verificationStatus === "VERIFIED" && l.quantity > 0
                );
                const lowestAsk =
                  verifiedListings.length > 0
                    ? Math.min(...verifiedListings.map((l) => l.askingPrice))
                    : ev.originalPrice;
                const qtyAvailable = verifiedListings.reduce(
                  (sum, l) => sum + l.quantity,
                  0
                );
                const isVerifiedEvent = verifiedListings.length > 0;

                return (
                  <div
                    key={ev.id}
                    className="group rounded-3xl border border-slate-800 silver-card overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div
                        onClick={() => openEventDetails(ev.id)}
                        className="cursor-pointer relative h-52 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-5 flex flex-col justify-between border-b border-slate-800"
                      >
                        <div className="flex items-center justify-between">
                          <span className="rounded-full bg-slate-950/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-300 border border-slate-700/70">
                            {ev.category}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSaveEvent(ev.id);
                            }}
                            className="rounded-full bg-slate-950/80 border border-slate-700/60 p-2 text-slate-300 hover:text-sky-200 transition-colors"
                          >
                            <Heart
                              className={`h-4 w-4 ${
                                savedEventIds.includes(ev.id)
                                  ? "fill-sky-300 text-sky-300"
                                  : ""
                              }`}
                            />
                          </button>
                        </div>

                        <div>
                          <p className="text-xs font-medium text-slate-400">
                            {ev.artist}
                          </p>
                          <h3 className="text-xl font-black text-white mt-0.5 group-hover:chrome-text transition-all duration-300">
                            {ev.title}
                          </h3>
                        </div>
                      </div>

                      <div className="p-5 space-y-3">
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>{ev.date}</span>
                          <span className="font-semibold text-slate-200">
                            {ev.city}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-sky-300" />
                          {ev.venue}
                        </p>

                        <div>
                          {isVerifiedEvent ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-300/10 border border-sky-300/35 px-2.5 py-1 text-[11px] font-semibold text-sky-100">
                              <ShieldCheck className="h-3.5 w-3.5 text-sky-300" />
                              Verified Inventory ({qtyAvailable} left)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 border border-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-400">
                              <Clock className="h-3.5 w-3.5" />
                              Awaiting Verified Passes
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] text-slate-500 line-through block">
                          Original ₹{ev.originalPrice.toLocaleString("en-IN")}
                        </span>
                        <span className="text-lg font-black text-white">
                          ₹{lowestAsk.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openEventDetails(ev.id)}
                        className="rounded-full chrome-pill px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-950 hover:brightness-105 transition-all duration-300"
                      >
                        View Passes
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      )}

      {/* ==========================================
          VIEW 3: EVENT DETAILS PAGE
      ========================================== */}
      {activeTab === "event-detail" && (
        <main
          key="event-detail"
          className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-10 apple-enter"
        >
          <button
            type="button"
            onClick={() => setActiveTab("explore")}
            className="text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-colors"
          >
            ← Back to Explore Events
          </button>

          {!activeEvent ? (
            <div className="rounded-3xl border border-slate-800 silver-card p-10 text-center text-xs text-slate-400">
              No event selected.
            </div>
          ) : (
            <>
              <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-800/80 via-slate-900 to-slate-950 p-6 sm:p-10 grid gap-8 md:grid-cols-12 items-end shadow-2xl">
                <div className="md:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full chrome-pill px-3 py-1 text-xs font-black uppercase tracking-wider text-slate-950">
                      {activeEvent.badgeText}
                    </span>
                    <span className="rounded-full border border-slate-700 bg-slate-950/70 px-3 py-1 text-xs font-semibold text-slate-300">
                      {activeEvent.category}
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight chrome-text">
                    {activeEvent.title}
                  </h1>
                  <p className="text-base sm:text-lg font-semibold text-sky-100">
                    {activeEvent.artist}
                  </p>
                  <p className="text-sm text-slate-300/90 max-w-2xl leading-relaxed">
                    {activeEvent.description}
                  </p>
                </div>

                <div className="md:col-span-4 rounded-2xl border border-slate-700/80 bg-slate-950/85 p-5 space-y-3 backdrop-blur-xl">
                  <div className="flex items-center gap-3 text-xs text-slate-300">
                    <Calendar className="h-4 w-4 text-sky-300 shrink-0" />
                    <span>{activeEvent.date}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-300">
                    <Clock className="h-4 w-4 text-sky-300 shrink-0" />
                    <span>{activeEvent.time}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-300">
                    <MapPin className="h-4 w-4 text-sky-300 shrink-0" />
                    <span>
                      {activeEvent.venue}, {activeEvent.city}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Original Face Value</span>
                    <span className="font-bold text-white">
                      ₹{activeEvent.originalPrice.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black tracking-tight text-white">
                    Ticket Listings ({activeEventListings.length})
                  </h2>
                  <span className="text-xs text-slate-400">
                    Verified pass checkout
                  </span>
                </div>

                {activeEventListings.length === 0 ? (
                  <div className="rounded-3xl border border-slate-800 silver-card p-10 text-center text-slate-400 text-sm">
                    No available ticket listings for this event right now.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeEventListings.map((item) => {
                      const isVerified = item.verificationStatus === "VERIFIED";
                      const estFee = Math.round(item.askingPrice * 0.08);

                      return (
                        <div
                          key={item.id}
                          className="rounded-3xl border border-slate-800 silver-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                        >
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="text-lg font-black text-white">
                                {item.tier}
                              </h3>
                              <span className="text-xs text-slate-400">
                                • {item.section}
                              </span>
                              {isVerified ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-sky-300/15 border border-sky-300/45 px-2.5 py-0.5 text-[11px] font-bold text-sky-100">
                                  <ShieldCheck className="h-3.5 w-3.5 text-sky-300" />{" "}
                                  VERIFIED PASS
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 border border-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-slate-400">
                                  <Clock className="h-3.5 w-3.5" /> PENDING
                                  VERIFICATION
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                              <span>
                                Allocation:{" "}
                                <strong className="text-slate-200">
                                  {item.sellerName}
                                </strong>
                              </span>
                              <span>• {item.transferMethod}</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-6 border-t lg:border-t-0 border-slate-800 pt-4 lg:pt-0">
                            <div className="text-left lg:text-right">
                              <span className="text-[11px] text-slate-500 line-through block">
                                Face Value ₹
                                {item.originalPrice.toLocaleString("en-IN")}
                              </span>
                              <span className="text-2xl font-black text-white">
                                ₹{item.askingPrice.toLocaleString("en-IN")}
                              </span>
                              <span className="block text-[11px] text-slate-500">
                                + ₹{estFee} fee • {item.quantity} available
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setReportTargetId(item.id)}
                                className="rounded-full border border-slate-800 p-3 text-slate-400 hover:border-slate-500 hover:text-slate-200 transition-colors"
                                title="Report suspicious listing"
                              >
                                <Flag className="h-4 w-4" />
                              </button>

                              <button
                                type="button"
                                disabled={!isVerified}
                                onClick={() => startCheckout(item)}
                                className={`rounded-full px-6 py-3 text-xs font-black uppercase tracking-wider transition-all duration-300 ${
                                  isVerified
                                    ? "chrome-pill text-slate-950 hover:brightness-105"
                                    : "bg-slate-900 text-slate-500 cursor-not-allowed border border-slate-800"
                                }`}
                              >
                                {isVerified ? "Purchase Pass" : "Pending"}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      )}

      {/* ==========================================
          VIEW 4: ACCOUNT & ORDERS
      ========================================== */}
      {activeTab === "account" && (
        <main
          key="account"
          className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8 apple-enter"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-800 silver-card p-6 space-y-4">
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Ticket className="h-5 w-5 text-sky-300" />
                <span>My Purchases ({orders.length})</span>
              </h2>
              {orders.length === 0 ? (
                <p className="text-xs text-slate-500">No purchases yet.</p>
              ) : (
                orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-sky-200">
                        {ord.id}
                      </span>
                      <span className="rounded-full bg-slate-800 border border-slate-700 px-2.5 py-0.5 text-[10px] font-bold text-slate-200">
                        {ord.status}
                      </span>
                    </div>
                    <p className="font-bold text-sm text-white">
                      {ord.eventTitle}
                    </p>
                    <p className="text-xs text-slate-400">
                      {ord.quantity}x {ord.tier} • Paid ₹
                      {ord.totalPaid.toLocaleString("en-IN")}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-6">
              <div className="rounded-3xl border border-slate-800 silver-card p-6 space-y-3">
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Heart className="h-5 w-5 text-sky-300" />
                  <span>Saved Events ({savedEventIds.length})</span>
                </h2>
                {savedEventIds.length === 0 ? (
                  <p className="text-xs text-slate-500">No saved events yet.</p>
                ) : (
                  events
                    .filter((e) => savedEventIds.includes(e.id))
                    .map((ev) => (
                      <div
                        key={ev.id}
                        onClick={() => openEventDetails(ev.id)}
                        className="cursor-pointer flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/90 p-3 hover:border-sky-300/50 transition-all"
                      >
                        <div>
                          <p className="text-xs font-bold text-white">
                            {ev.title}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {ev.date} • {ev.city}
                          </p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-sky-300" />
                      </div>
                    ))
                )}
              </div>

              <div className="rounded-3xl border border-slate-800 silver-card p-6 space-y-3">
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Bell className="h-5 w-5 text-sky-300" />
                  <span>Notifications</span>
                </h2>
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-500">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-white">
                        <span>{n.title}</span>
                        <span className="text-slate-500 font-normal">
                          {n.time}
                        </span>
                      </div>
                      <p className="text-slate-400">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ==========================================
          VIEW 5: TRUST & SAFETY (NO ESCROW)
      ========================================== */}
      {activeTab === "trust" && (
        <main
          key="trust"
          className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-10 apple-enter"
        >
          <div className="space-y-3 border-b border-slate-800 pb-8">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-sky-300/80">
              TIXORA Guarantee
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight chrome-text">
              100% Genuine Passes.
            </h1>
            <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
              Every ticket on TIXORA is checked for authenticity and delivered
              directly through verified transfer channels.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                title: "1. 100% Genuine Pass Guarantee",
                desc: "Every pass is verified for authenticity and seat/tier accuracy before it can be purchased.",
              },
              {
                title: "2. Direct Ticket Transfer",
                desc: "Confirmed orders are delivered directly via official app transfer, M-ticket QR, or scheduled handover.",
              },
              {
                title: "3. Fraud Reporting",
                desc: "Flag any listing that looks suspicious so it can be reviewed and removed immediately.",
              },
              {
                title: "4. Cancellation & Dispute Support",
                desc: "Clear refund and resolution support if an event is cancelled or a pass cannot be fulfilled.",
              },
            ].map((policy) => (
              <div
                key={policy.title}
                className="rounded-3xl border border-slate-800 silver-card p-6 space-y-2"
              >
                <h3 className="text-lg font-black chrome-text">
                  {policy.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {policy.desc}
                </p>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ==========================================
          CHECKOUT MODAL
      ========================================== */}
      {checkoutListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl apple-enter">
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-700/80 silver-card p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setCheckoutListingId(null)}
              className="absolute top-5 right-5 rounded-full bg-slate-900 border border-slate-800 p-2 text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            {confirmedOrder ? (
              <div className="text-center space-y-4 py-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full chrome-pill text-slate-950">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-sky-200">
                  Order Confirmed • {confirmedOrder.id}
                </span>
                <h3 className="text-2xl font-black text-white">
                  You&apos;re Getting Back In.
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutListingId(null);
                    setActiveTab("account");
                  }}
                  className="w-full rounded-full chrome-pill py-3.5 text-xs font-black uppercase tracking-wider text-slate-950"
                >
                  View in My Purchases
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-200">
                    <ShieldCheck className="h-3.5 w-3.5 text-sky-300" /> TIXORA
                    VERIFIED CHECKOUT
                  </span>
                  <h3 className="text-xl font-black text-white mt-1">
                    {checkoutListing.tier}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {checkoutListing.quantity} passes available
                  </p>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <span className="text-xs font-semibold text-slate-300">
                    Ticket Quantity
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setCheckoutQty((q) => Math.max(1, q - 1))}
                      className="h-8 w-8 rounded-full bg-slate-800 hover:bg-slate-700 font-bold text-white transition-colors"
                    >
                      -
                    </button>
                    <span className="font-black text-sm">{checkoutQty}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setCheckoutQty((q) =>
                          Math.min(checkoutListing.quantity, q + 1)
                        )
                      }
                      className="h-8 w-8 rounded-full bg-slate-800 hover:bg-slate-700 font-bold text-white transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                {(() => {
                  const safeQty = Math.min(
                    Math.max(1, checkoutQty),
                    checkoutListing.quantity
                  );
                  const sub = checkoutListing.askingPrice * safeQty;
                  const fee = Math.round(sub * 0.08);
                  const gst = Math.round(fee * 0.18);
                  const total = sub + fee + gst;

                  return (
                    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs">
                      <div className="flex justify-between text-slate-400">
                        <span>
                          Tickets ({safeQty} × ₹
                          {checkoutListing.askingPrice.toLocaleString("en-IN")})
                        </span>
                        <span>₹{sub.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Service Fee (8%)</span>
                        <span>₹{fee.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>GST on Fee (18%)</span>
                        <span>₹{gst.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="border-t border-slate-800 pt-2 flex justify-between text-base font-black text-white">
                        <span>Total Payable</span>
                        <span className="chrome-text">
                          ₹{total.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("upi")}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-bold transition-all ${
                      paymentMethod === "upi"
                        ? "border-sky-300/70 bg-sky-300/15 text-white"
                        : "border-slate-800 bg-slate-950 text-slate-400"
                    }`}
                  >
                    <Smartphone className="h-4 w-4" /> UPI Instant
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-bold transition-all ${
                      paymentMethod === "card"
                        ? "border-sky-300/70 bg-sky-300/15 text-white"
                        : "border-slate-800 bg-slate-950 text-slate-400"
                    }`}
                  >
                    <CreditCard className="h-4 w-4" /> Card
                  </button>
                </div>

                <button
                  type="button"
                  disabled={paymentProcessing}
                  onClick={handleConfirmPayment}
                  className="w-full rounded-full chrome-pill py-4 text-xs font-black uppercase tracking-wider text-slate-950 hover:brightness-105 disabled:opacity-50 transition-all"
                >
                  {paymentProcessing
                    ? "Confirming Payment..."
                    : "Confirm & Pay Securely"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FRAUD REPORT MODAL */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl apple-enter">
          <form
            onSubmit={handleReportSubmit}
            className="relative w-full max-w-md rounded-3xl border border-slate-700/80 silver-card p-6 space-y-4"
          >
            <button
              type="button"
              onClick={() => setReportTargetId(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-lg font-black text-white">Report Listing</h3>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
            >
              <option>Suspected duplicate barcode / unverified pass</option>
              <option>Incorrect seat tier or date details</option>
              <option>Transfer issue or invalid pass</option>
            </select>
            <button
              type="submit"
              className="w-full rounded-full chrome-pill py-3 text-xs font-black uppercase tracking-wider text-slate-950"
            >
              Submit Report
            </button>
          </form>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-20 border-t border-slate-800/80 bg-[#050608] py-10 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <img
              src="/img-2336.png"
              alt="TIXORA logo"
              className="h-5 w-5 object-contain opacity-90"
            />
            <span className="font-black tracking-widest chrome-text">
              TIXORA
            </span>
            <span>— Missed the drop? Get back in.</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveTab("home")}
              className="hover:text-sky-200 transition-colors"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("explore")}
              className="hover:text-sky-200 transition-colors"
            >
              Explore Events
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("trust")}
              className="hover:text-sky-200 transition-colors"
            >
              Trust &amp; Safety
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("account")}
              className="hover:text-sky-200 transition-colors"
            >
              Account
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}