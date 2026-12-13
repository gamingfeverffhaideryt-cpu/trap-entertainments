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
  Plus,
  Upload,
  Bell,
  Heart,
  Lock,
  CreditCard,
  Smartphone,
  X,
  ChevronRight,
  Flag,
  Trash2,
  KeyRound,
  ShieldAlert,
} from "lucide-react";

// ==========================================
// 1. OWNER ADMIN KEY (CHANGE THIS TO YOUR OWN)
// ==========================================
const OWNER_ADMIN_KEY = "tixora-owner-2026";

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
  posterGradient: string;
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
  status: "CONFIRMED_ESCROW" | "TRANSFERRED";
}

interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
}

type ActiveTab =
  | "home"
  | "explore"
  | "event-detail"
  | "sell"
  | "account"
  | "trust"
  | "admin";

const CATEGORIES: ("All" | Category)[] = [
  "All",
  "Concerts",
  "Music Festivals",
  "Nightlife",
  "DJ Events",
  "Sports",
  "Comedy & Entertainment",
];

const POSTER_THEMES = [
  "from-zinc-900 via-neutral-900 to-black",
  "from-emerald-950/60 via-zinc-900 to-black",
  "from-lime-950/50 via-zinc-900 to-black",
  "from-red-950/40 via-zinc-900 to-black",
  "from-amber-950/40 via-zinc-900 to-black",
];

const EVENTS_STORAGE_KEY = "tixora_owner_events_v2";
const LISTINGS_STORAGE_KEY = "tixora_owner_listings_v2";
const ORDERS_STORAGE_KEY = "tixora_owner_orders_v2";

function sanitizePositiveInt(val: number, fallback: number, max = 50): number {
  if (!Number.isFinite(val) || Number.isNaN(val)) return fallback;
  const floored = Math.floor(val);
  if (floored < 1) return 1;
  if (floored > max) return max;
  return floored;
}

function sanitizePositiveAmount(val: number, fallback: number): number {
  if (!Number.isFinite(val) || Number.isNaN(val)) return fallback;
  const rounded = Math.round(val);
  return rounded < 1 ? 1 : rounded;
}

export default function TixoraMarketplace() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [events, setEvents] = useState<EventItem[]>([]);
  const [listings, setListings] = useState<TicketListing[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [hydrated, setHydrated] = useState<boolean>(false);

  // Owner Admin Lock State
  const [isOwnerUnlocked, setIsOwnerUnlocked] = useState<boolean>(false);
  const [adminKeyInput, setAdminKeyInput] = useState<string>("");
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);

  const [savedEventIds, setSavedEventIds] = useState<string[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [eligibleBalance, setEligibleBalance] = useState<number>(0);
  const [withdrawnTotal, setWithdrawnTotal] = useState<number>(0);
  const [upiId, setUpiId] = useState<string>("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Owner-Only Add Event Form State
  const [evtTitle, setEvtTitle] = useState<string>("");
  const [evtArtist, setEvtArtist] = useState<string>("");
  const [evtCategory, setEvtCategory] = useState<Category>("DJ Events");
  const [evtDate, setEvtDate] = useState<string>("");
  const [evtDateFilter, setEvtDateFilter] = useState<
    "This Week" | "This Month" | "Next Month"
  >("This Week");
  const [evtTime, setEvtTime] = useState<string>("8:00 PM IST");
  const [evtVenue, setEvtVenue] = useState<string>("");
  const [evtCity, setEvtCity] = useState<string>("Bengaluru");
  const [evtOriginalPrice, setEvtOriginalPrice] = useState<number>(2500);
  const [evtBadge, setEvtBadge] = useState<string>("VERIFIED DROP");
  const [evtDescription, setEvtDescription] = useState<string>("");

  // Search & Explore Filter State
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedCity, setSelectedCity] = useState<string>("All");
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(25000);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);

  // Seller / User Ticket Submission Form State (Always starts PENDING_VERIFICATION)
  const [newEventId, setNewEventId] = useState<string>("");
  const [newSellerName, setNewSellerName] = useState<string>("");
  const [newCategory, setNewCategory] = useState<Category>("DJ Events");
  const [newTier, setNewTier] = useState<string>("");
  const [newSection, setNewSection] = useState<string>("");
  const [newQuantity, setNewQuantity] = useState<number>(1);
  const [newOriginalPrice, setNewOriginalPrice] = useState<number>(2500);
  const [newAskingPrice, setNewAskingPrice] = useState<number>(1999);
  const [newProofName, setNewProofName] = useState<string>("");
  const [newTransferMethod, setNewTransferMethod] = useState<string>(
    "Official App Transfer"
  );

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

  // Report Fraud Modal State
  const [reportTargetId, setReportTargetId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<string>(
    "Suspected duplicate barcode / unverified screenshot"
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
            setNewEventId(parsedEvents[0].id);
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

  const handleUnlockAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminKeyInput.trim() === OWNER_ADMIN_KEY) {
      setIsOwnerUnlocked(true);
      setAdminAuthError(null);
      setAdminKeyInput("");
      showToast("Owner Admin unlocked.");
    } else {
      setAdminAuthError("Invalid owner key.");
    }
  };

  // Owner-only event creation
  const handleOwnerAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwnerUnlocked) {
      showToast("Unauthorized: Unlock Admin first.");
      return;
    }
    if (!evtTitle.trim() || !evtVenue.trim() || !evtDate.trim()) {
      showToast("Enter event title, date, and venue.");
      return;
    }

    const createdEvent: EventItem = {
      id: `evt-${Date.now().toString(36)}`,
      title: evtTitle.trim().toUpperCase(),
      artist: evtArtist.trim() || "Lineup TBA",
      category: evtCategory,
      date: evtDate.trim(),
      dateFilter: evtDateFilter,
      time: evtTime.trim() || "8:00 PM IST",
      venue: evtVenue.trim(),
      city: evtCity.trim() || "Bengaluru",
      originalPrice: sanitizePositiveAmount(evtOriginalPrice, 1000),
      posterGradient:
        POSTER_THEMES[events.length % POSTER_THEMES.length] || POSTER_THEMES[0],
      badgeText: evtBadge.trim() || "VERIFIED DROP",
      description:
        evtDescription.trim() ||
        "Verified pass allocation listed directly on TIXORA.",
    };

    setEvents((prev) => [createdEvent, ...prev]);
    setSelectedEventId(createdEvent.id);
    setNewEventId(createdEvent.id);
    setEvtTitle("");
    setEvtArtist("");
    setEvtDate("");
    setEvtVenue("");
    setEvtDescription("");
    showToast(`Published event: ${createdEvent.title}`);
  };

  const handleOwnerDeleteEvent = (eventId: string) => {
    if (!isOwnerUnlocked) return;
    setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
    setListings((prev) => prev.filter((lst) => lst.eventId !== eventId));
    if (selectedEventId === eventId) {
      setSelectedEventId("");
    }
    if (newEventId === eventId) {
      setNewEventId("");
    }
    showToast("Event and its listings removed.");
  };

  const cityOptions = useMemo(() => {
    const unique = Array.from(
      new Set(events.map((e) => e.city.trim()).filter(Boolean))
    );
    return unique;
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

  // New ticket submissions always start PENDING_VERIFICATION until owner approves
  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    const targetEventId = newEventId || events[0]?.id;
    if (!targetEventId) {
      showToast("No active events available yet.");
      return;
    }
    if (!newTier.trim() || !newProofName.trim()) {
      showToast("Enter pass tier and upload proof of ownership.");
      return;
    }

    const safeQty = sanitizePositiveInt(newQuantity, 1, 20);
    const safeOrig = sanitizePositiveAmount(newOriginalPrice, 500);
    const safeAsk = sanitizePositiveAmount(newAskingPrice, 500);

    const created: TicketListing = {
      id: `lst-${Date.now().toString(36)}`,
      eventId: targetEventId,
      sellerName: newSellerName.trim() || "Ticket Holder",
      tier: newTier.trim(),
      section: newSection.trim() || "General Allocation",
      quantity: safeQty,
      originalPrice: safeOrig,
      askingPrice: safeAsk,
      verificationStatus: "PENDING_VERIFICATION",
      proofFileName: newProofName.trim(),
      transferMethod: newTransferMethod.trim() || "Official App Transfer",
    };

    setListings((prev) => [created, ...prev]);
    setNewTier("");
    setNewSection("");
    setNewProofName("");
    showToast(
      "Submitted for verification. Passes stay locked until owner approval."
    );
  };

  const startCheckout = (listing: TicketListing) => {
    if (listing.verificationStatus !== "VERIFIED") {
      showToast("Blocked: Only owner-verified passes can be purchased.");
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
      showToast("Listing is no longer available for purchase.");
      setCheckoutListingId(null);
      return;
    }

    const validQty = Math.min(Math.max(1, checkoutQty), latest.quantity);
    setPaymentProcessing(true);

    setTimeout(() => {
      const subtotal = latest.askingPrice * validQty;
      const buyerFee = Math.round(subtotal * 0.08);
      const gst = Math.round(buyerFee * 0.18);
      const totalPaid = subtotal + buyerFee + gst;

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
        status: "CONFIRMED_ESCROW",
      };

      setOrders((prev) => [order, ...prev]);
      setListings((prev) =>
        prev.map((item) =>
          item.id === latest.id
            ? { ...item, quantity: Math.max(0, item.quantity - validQty) }
            : item
        )
      );
      setEligibleBalance((prev) => prev + Math.round(subtotal * 0.95));
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: "Payment Confirmed — Escrow Locked",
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

  const handleAdminVerify = (
    listingId: string,
    decision: "VERIFIED" | "REJECTED"
  ) => {
    if (!isOwnerUnlocked) {
      showToast("Unauthorized: Unlock Admin first.");
      return;
    }
    setListings((prev) =>
      prev.map((l) =>
        l.id === listingId
          ? { ...l, verificationStatus: decision, reported: false }
          : l
      )
    );
    showToast(
      decision === "VERIFIED"
        ? "Approved — listing is now VERIFIED and purchasable."
        : "Listing rejected."
    );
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
    showToast("Flagged for owner review.");
  };

  const handleWithdrawEarnings = () => {
    if (eligibleBalance <= 0) {
      showToast("No eligible balance to withdraw.");
      return;
    }
    const cleanUpi = upiId.trim();
    if (!cleanUpi || !cleanUpi.includes("@")) {
      showToast("Enter a valid UPI ID (e.g., name@upi).");
      return;
    }
    const amount = eligibleBalance;
    setWithdrawnTotal((prev) => prev + amount);
    setEligibleBalance(0);
    showToast(`₹${amount.toLocaleString("en-IN")} withdrawn to ${cleanUpi}`);
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="min-h-screen bg-[#080808] text-white font-sans selection:bg-[#C5FF00] selection:text-black">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-[#C5FF00]/40 bg-zinc-950/95 px-5 py-3.5 text-xs sm:text-sm font-semibold text-white shadow-[0_0_30px_rgba(197,255,0,0.2)] backdrop-blur-xl">
          <span className="h-2.5 w-2.5 rounded-full bg-[#C5FF00] animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#080808]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-4">
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className="flex items-center gap-3 text-left group"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C5FF00] text-black font-black text-lg tracking-tighter transition-transform group-hover:scale-105">
              TX
            </div>
            <div>
              <span className="text-xl font-black tracking-[0.18em] text-white">
                TIXORA
              </span>
              <span className="hidden lg:inline-block ml-3 text-[11px] uppercase tracking-widest text-zinc-500">
                Missed the drop? Get back in.
              </span>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1 rounded-2xl border border-white/10 bg-zinc-950/80 p-1">
            {[
              { id: "home", label: "Home" },
              { id: "explore", label: "Explore Events" },
              { id: "sell", label: "Sell Tickets" },
              { id: "trust", label: "Trust & Safety" },
              { id: "account", label: "Account" },
              { id: "admin", label: "Admin" },
            ].map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveTab(nav.id as ActiveTab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold tracking-wide transition-all ${
                  activeTab === nav.id
                    ? "bg-[#C5FF00] text-black"
                    : "text-zinc-400 hover:text-white"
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
            className="relative rounded-xl border border-white/10 bg-zinc-900/70 p-2.5 text-zinc-300 hover:border-[#C5FF00]/50 hover:text-white transition-colors"
            title="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#C5FF00] text-[10px] font-black text-black">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex md:hidden items-center gap-1.5 overflow-x-auto border-t border-white/10 px-4 py-2.5">
          {[
            { id: "home", label: "Home" },
            { id: "explore", label: "Explore" },
            { id: "sell", label: "Sell" },
            { id: "trust", label: "Safety" },
            { id: "account", label: "Account" },
            { id: "admin", label: "Admin" },
          ].map((nav) => (
            <button
              key={nav.id}
              type="button"
              onClick={() => setActiveTab(nav.id as ActiveTab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                activeTab === nav.id
                  ? "bg-[#C5FF00] text-black"
                  : "bg-zinc-900 text-zinc-400"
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
        <main>
          <section className="relative overflow-hidden border-b border-white/10">
            <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[420px] w-[720px] rounded-full bg-[#C5FF00]/10 blur-[140px]" />

            <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24">
              <div className="max-w-4xl space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#C5FF00]/30 bg-[#C5FF00]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#C5FF00]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>100% Escrow-Protected Verified Resale</span>
                </div>

                <h1 className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tighter leading-[0.94] text-white">
                  THE SHOW <br />
                  ISN&apos;T{" "}
                  <span className="text-[#C5FF00] italic">OVER.</span>
                </h1>

                <p className="text-base sm:text-xl text-zinc-400 max-w-2xl font-normal leading-relaxed">
                  Find tickets to the events everyone else missed out on.
                </p>

                <div className="pt-2 max-w-2xl">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl border border-white/15 bg-zinc-950 p-2 shadow-2xl focus-within:border-[#C5FF00]">
                    <div className="flex items-center flex-1 px-3 py-2">
                      <Search className="h-5 w-5 text-[#C5FF00] mr-3 shrink-0" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") setActiveTab("explore");
                        }}
                        placeholder="Search by event, artist, venue, or city..."
                        className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-zinc-500 outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("explore")}
                      className="rounded-xl bg-[#C5FF00] px-6 py-3 text-sm font-black uppercase tracking-wider text-black hover:brightness-110 transition-all"
                    >
                      Search Drops
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("explore")}
                    className="inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 text-sm font-black uppercase tracking-wider text-black hover:bg-[#C5FF00] transition-all"
                  >
                    <span>Browse Events</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("sell")}
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-zinc-950 px-7 py-4 text-sm font-black uppercase tracking-wider text-white hover:border-[#C5FF00] hover:text-[#C5FF00] transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Sell Tickets</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C5FF00]">
                  TIXORA Drops
                </p>
                <h2 className="text-3xl sm:text-4xl font-black tracking-tight mt-1">
                  Active Events ({events.length})
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("explore")}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-[#C5FF00] transition-colors"
              >
                <span>Explore All</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {events.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-zinc-950 p-10 text-center space-y-4">
                <p className="text-lg font-black text-white">
                  No events published yet
                </p>
                <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto">
                  Unlock Admin to publish events and verify ticket passes.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("admin")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C5FF00] px-5 py-3 text-xs font-black uppercase tracking-wider text-black"
                >
                  <KeyRound className="h-4 w-4" />
                  <span>Go to Admin</span>
                </button>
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
                      className="group cursor-pointer rounded-3xl border border-white/10 bg-zinc-950 overflow-hidden hover:border-[#C5FF00]/60 transition-all duration-300 flex flex-col justify-between"
                    >
                      <div
                        className={`relative h-64 bg-gradient-to-br ${ev.posterGradient} p-6 flex flex-col justify-between border-b border-white/10 overflow-hidden`}
                      >
                        <div className="flex items-center justify-between z-10">
                          <span className="rounded-lg bg-black/80 border border-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#C5FF00]">
                            {ev.badgeText}
                          </span>
                        </div>

                        <div className="z-10">
                          <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                            {ev.artist}
                          </p>
                          <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1 group-hover:text-[#C5FF00] transition-colors">
                            {ev.title}
                          </h3>
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between text-xs text-zinc-400">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#C5FF00]" />
                            {ev.date}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[#C5FF00]" />
                            {ev.city}
                          </span>
                        </div>

                        <div className="pt-3 border-t border-white/10 flex items-end justify-between">
                          <div>
                            <span className="text-[11px] text-zinc-500 line-through block">
                              MRP ₹{ev.originalPrice.toLocaleString("en-IN")}
                            </span>
                            <span className="text-xl font-black text-white">
                              ₹{lowestResale.toLocaleString("en-IN")}
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="block text-xs font-bold text-[#C5FF00]">
                              {totalQty} verified left
                            </span>
                            <span className="text-[11px] text-zinc-400">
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
          VIEW 2: EXPLORE EVENTS (READ-ONLY FOR PUBLIC)
      ========================================== */}
      {activeTab === "explore" && (
        <main className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C5FF00]">
                Event Discovery
              </p>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight mt-1">
                Explore Events
              </h1>
            </div>

            <div className="flex items-center rounded-xl border border-white/15 bg-zinc-950 px-4 py-2.5 w-full md:w-80 focus-within:border-[#C5FF00]">
              <Search className="h-4 w-4 text-zinc-500 mr-2.5" />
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
                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? "bg-[#C5FF00] text-black"
                    : "border border-white/10 bg-zinc-950 text-zinc-400 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 rounded-2xl border border-white/10 bg-zinc-950 p-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1.5">
                City
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-xs font-semibold text-white outline-none focus:border-[#C5FF00]"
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
              <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1.5">
                Date Window
              </label>
              <select
                value={selectedDateFilter}
                onChange={(e) => setSelectedDateFilter(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-xs font-semibold text-white outline-none focus:border-[#C5FF00]"
              >
                <option value="All">Any Date</option>
                <option value="This Week">This Week</option>
                <option value="This Month">This Month</option>
                <option value="Next Month">Next Month</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1.5">
                Max Price: ₹{maxPrice.toLocaleString("en-IN")}
              </label>
              <input
                type="range"
                min={500}
                max={25000}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#C5FF00] mt-1.5"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setVerifiedOnly(!verifiedOnly)}
                className={`w-full flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                  verifiedOnly
                    ? "border-[#C5FF00] bg-[#C5FF00]/15 text-[#C5FF00]"
                    : "border-white/10 bg-black text-zinc-400"
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Verified Passes Only</span>
              </button>
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-zinc-950 p-10 text-center text-xs sm:text-sm text-zinc-400">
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
                    className="group rounded-3xl border border-white/10 bg-zinc-950 overflow-hidden hover:border-[#C5FF00]/50 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div
                        onClick={() => openEventDetails(ev.id)}
                        className={`cursor-pointer relative h-52 bg-gradient-to-br ${ev.posterGradient} p-5 flex flex-col justify-between border-b border-white/10`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="rounded-md bg-black/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-300 border border-white/10">
                            {ev.category}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSaveEvent(ev.id);
                            }}
                            className="rounded-full bg-black/70 p-2 text-zinc-300 hover:text-[#C5FF00]"
                          >
                            <Heart
                              className={`h-4 w-4 ${
                                savedEventIds.includes(ev.id)
                                  ? "fill-[#C5FF00] text-[#C5FF00]"
                                  : ""
                              }`}
                            />
                          </button>
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-zinc-400">
                            {ev.artist}
                          </p>
                          <h3 className="text-xl font-black text-white mt-0.5 group-hover:text-[#C5FF00] transition-colors">
                            {ev.title}
                          </h3>
                        </div>
                      </div>

                      <div className="p-5 space-y-3">
                        <div className="flex items-center justify-between text-xs text-zinc-400">
                          <span>{ev.date}</span>
                          <span className="font-bold text-white">{ev.city}</span>
                        </div>
                        <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#C5FF00]" />
                          {ev.venue}
                        </p>

                        <div>
                          {isVerifiedEvent ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#C5FF00]/10 border border-[#C5FF00]/30 px-2.5 py-1 text-[11px] font-bold text-[#C5FF00]">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Verified Inventory ({qtyAvailable} left)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 text-[11px] font-bold text-amber-400">
                              <Clock className="h-3.5 w-3.5" />
                              Awaiting Verified Passes
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-white/10 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] text-zinc-500 line-through block">
                          Original ₹{ev.originalPrice.toLocaleString("en-IN")}
                        </span>
                        <span className="text-lg font-black text-white">
                          ₹{lowestAsk.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openEventDetails(ev.id)}
                        className="rounded-xl bg-[#C5FF00] px-4 py-2.5 text-xs font-black uppercase tracking-wider text-black hover:brightness-110 transition-all"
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
        <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-10">
          <button
            type="button"
            onClick={() => setActiveTab("explore")}
            className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-[#C5FF00]"
          >
            ← Back to Explore Events
          </button>

          {!activeEvent ? (
            <div className="rounded-3xl border border-white/10 bg-zinc-950 p-10 text-center text-xs text-zinc-400">
              No event selected.
            </div>
          ) : (
            <>
              <div
                className={`rounded-3xl border border-white/10 bg-gradient-to-br ${activeEvent.posterGradient} p-6 sm:p-10 grid gap-8 md:grid-cols-12 items-end`}
              >
                <div className="md:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#C5FF00] px-3 py-1 text-xs font-black uppercase tracking-wider text-black">
                      {activeEvent.badgeText}
                    </span>
                    <span className="rounded-lg border border-white/15 bg-black/60 px-3 py-1 text-xs font-bold text-zinc-300">
                      {activeEvent.category}
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
                    {activeEvent.title}
                  </h1>
                  <p className="text-base sm:text-lg font-bold text-[#C5FF00]">
                    {activeEvent.artist}
                  </p>
                  <p className="text-sm text-zinc-300 max-w-2xl leading-relaxed">
                    {activeEvent.description}
                  </p>
                </div>

                <div className="md:col-span-4 rounded-2xl border border-white/10 bg-black/75 p-5 space-y-3 backdrop-blur-md">
                  <div className="flex items-center gap-3 text-xs text-zinc-300">
                    <Calendar className="h-4 w-4 text-[#C5FF00] shrink-0" />
                    <span>{activeEvent.date}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-zinc-300">
                    <Clock className="h-4 w-4 text-[#C5FF00] shrink-0" />
                    <span>{activeEvent.time}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-zinc-300">
                    <MapPin className="h-4 w-4 text-[#C5FF00] shrink-0" />
                    <span>
                      {activeEvent.venue}, {activeEvent.city}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-zinc-500">Original Face Value</span>
                    <span className="font-bold text-white">
                      ₹{activeEvent.originalPrice.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black tracking-tight">
                    Ticket Listings ({activeEventListings.length})
                  </h2>
                  <span className="text-xs text-zinc-400">
                    Escrow protected checkout
                  </span>
                </div>

                {activeEventListings.length === 0 ? (
                  <div className="rounded-3xl border border-white/10 bg-zinc-950 p-10 text-center text-zinc-400 text-sm">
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
                          className="rounded-2xl border border-white/10 bg-zinc-950 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:border-[#C5FF00]/40 transition-all"
                        >
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="text-lg font-black text-white">
                                {item.tier}
                              </h3>
                              <span className="text-xs text-zinc-400">
                                • {item.section}
                              </span>
                              {isVerified ? (
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#C5FF00]/15 border border-[#C5FF00]/40 px-2.5 py-0.5 text-[11px] font-black text-[#C5FF00]">
                                  <ShieldCheck className="h-3.5 w-3.5" />{" "}
                                  VERIFIED PASS
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 border border-amber-500/40 px-2.5 py-0.5 text-[11px] font-bold text-amber-400">
                                  <Clock className="h-3.5 w-3.5" /> PENDING
                                  VERIFICATION
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                              <span>
                                Seller:{" "}
                                <strong className="text-white">
                                  {item.sellerName}
                                </strong>
                              </span>
                              <span>• {item.transferMethod}</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-6 border-t lg:border-t-0 border-white/10 pt-4 lg:pt-0">
                            <div className="text-left lg:text-right">
                              <span className="text-[11px] text-zinc-500 line-through block">
                                Face Value ₹
                                {item.originalPrice.toLocaleString("en-IN")}
                              </span>
                              <span className="text-2xl font-black text-white">
                                ₹{item.askingPrice.toLocaleString("en-IN")}
                              </span>
                              <span className="block text-[11px] text-zinc-500">
                                + ₹{estFee} escrow fee • {item.quantity}{" "}
                                available
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setReportTargetId(item.id)}
                                className="rounded-xl border border-white/10 p-3 text-zinc-500 hover:border-red-500/50 hover:text-red-400 transition-colors"
                                title="Report suspicious listing"
                              >
                                <Flag className="h-4 w-4" />
                              </button>

                              <button
                                type="button"
                                disabled={!isVerified}
                                onClick={() => startCheckout(item)}
                                className={`rounded-xl px-6 py-3 text-xs font-black uppercase tracking-wider transition-all ${
                                  isVerified
                                    ? "bg-[#C5FF00] text-black hover:brightness-110"
                                    : "bg-zinc-900 text-zinc-500 cursor-not-allowed border border-white/10"
                                }`}
                              >
                                {isVerified ? "Purchase Pass" : "Awaiting Audit"}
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
          VIEW 4: SELL TICKETS (PENDING UNTIL APPROVED)
      ========================================== */}
      {activeTab === "sell" && (
        <main className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C5FF00]">
                Ticket Submissions &amp; Payouts
              </p>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight mt-1">
                List Passes for Verification
              </h1>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-[#C5FF00]/30 bg-zinc-950 p-6 space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                Eligible to Withdraw
              </span>
              <div className="text-3xl font-black text-[#C5FF00]">
                ₹{eligibleBalance.toLocaleString("en-IN")}
              </div>
              <div className="pt-2 flex items-center gap-2">
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-xs text-white outline-none"
                  placeholder="Enter UPI ID (e.g. name@upi)"
                />
                <button
                  type="button"
                  onClick={handleWithdrawEarnings}
                  disabled={eligibleBalance <= 0}
                  className="rounded-xl bg-[#C5FF00] px-4 py-2 text-xs font-black text-black disabled:opacity-40 whitespace-nowrap"
                >
                  Withdraw
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-zinc-950 p-6 space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                Completed Payouts
              </span>
              <div className="text-3xl font-black text-white">
                ₹{withdrawnTotal.toLocaleString("en-IN")}
              </div>
              <p className="text-xs text-zinc-500">Settled via UPI / IMPS</p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-zinc-950 p-6 space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                Verified Live Passes
              </span>
              <div className="text-3xl font-black text-white">
                {
                  listings.filter(
                    (l) => l.verificationStatus === "VERIFIED" && l.quantity > 0
                  ).length
                }
              </div>
              <p className="text-xs text-zinc-500">
                Only owner-approved passes can be bought
              </p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateListing}
              className="lg:col-span-7 rounded-3xl border border-white/10 bg-zinc-950 p-6 sm:p-8 space-y-5"
            >
              <h2 className="text-xl font-black text-white">
                Submit Ticket Pass
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Select Event
                  </label>
                  <select
                    value={newEventId}
                    onChange={(e) => setNewEventId(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#C5FF00]"
                  >
                    {events.length === 0 ? (
                      <option value="">No events published yet</option>
                    ) : (
                      events.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.title} ({ev.city})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Seller Name
                  </label>
                  <input
                    type="text"
                    value={newSellerName}
                    onChange={(e) => setNewSellerName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as Category)
                    }
                    className="w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#C5FF00]"
                  >
                    {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Transfer Method
                  </label>
                  <input
                    type="text"
                    value={newTransferMethod}
                    onChange={(e) => setNewTransferMethod(e.target.value)}
                    placeholder="Official App Transfer"
                    className="w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Pass Tier / Stand
                  </label>
                  <input
                    type="text"
                    required
                    value={newTier}
                    onChange={(e) => setNewTier(e.target.value)}
                    placeholder="e.g., VIP Phase 2"
                    className="w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Section / Row
                  </label>
                  <input
                    type="text"
                    value={newSection}
                    onChange={(e) => setNewSection(e.target.value)}
                    placeholder="e.g., Zone A"
                    className="w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Quantity (1–20)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Original Price (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newOriginalPrice}
                    onChange={(e) =>
                      setNewOriginalPrice(Number(e.target.value))
                    }
                    className="w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#C5FF00] mb-1.5">
                    Asking Price (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newAskingPrice}
                    onChange={(e) => setNewAskingPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#C5FF00]/50 bg-black px-3.5 py-2.5 text-sm font-bold text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Proof of Ownership
                </label>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-white/25 bg-black p-4">
                  <div className="flex items-center gap-3">
                    <Upload className="h-5 w-5 text-[#C5FF00]" />
                    <span className="text-xs text-zinc-300">
                      {newProofName || "Upload booking PDF or screenshot"}
                    </span>
                  </div>
                  <label className="cursor-pointer rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-zinc-700">
                    Choose File
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setNewProofName(file.name);
                      }}
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={events.length === 0}
                className="w-full rounded-xl bg-[#C5FF00] py-3.5 text-sm font-black uppercase tracking-wider text-black hover:brightness-110 disabled:opacity-40 transition-all"
              >
                Submit for Owner Verification
              </button>
            </form>

            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-xl font-black text-white">Listings Queue</h2>
              {listings.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-zinc-950 p-6 text-xs text-zinc-400">
                  No listings submitted yet.
                </div>
              ) : (
                listings.map((lst) => {
                  const ev = events.find((e) => e.id === lst.eventId);
                  return (
                    <div
                      key={lst.id}
                      className="rounded-2xl border border-white/10 bg-zinc-950 p-5 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-400">
                          {ev?.title || "Event"}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-black ${
                            lst.verificationStatus === "VERIFIED"
                              ? "bg-[#C5FF00]/15 text-[#C5FF00]"
                              : lst.verificationStatus === "REJECTED"
                              ? "bg-red-500/15 text-red-400"
                              : "bg-amber-500/15 text-amber-400"
                          }`}
                        >
                          {lst.verificationStatus}
                        </span>
                      </div>
                      <p className="font-bold text-white text-sm">
                        {lst.tier} ({lst.quantity} left)
                      </p>
                      <div className="flex items-center justify-between text-xs text-zinc-500">
                        <span>Proof: {lst.proofFileName}</span>
                        <span className="font-bold text-white">
                          ₹{lst.askingPrice.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </main>
      )}

      {/* ==========================================
          VIEW 5: ACCOUNT & ORDERS
      ========================================== */}
      {activeTab === "account" && (
        <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-zinc-950 p-6 space-y-4">
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Ticket className="h-5 w-5 text-[#C5FF00]" />
                <span>My Purchases ({orders.length})</span>
              </h2>
              {orders.length === 0 ? (
                <p className="text-xs text-zinc-500">No purchases yet.</p>
              ) : (
                orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-2xl border border-white/10 bg-black p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-[#C5FF00]">
                        {ord.id}
                      </span>
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                        {ord.status}
                      </span>
                    </div>
                    <p className="font-bold text-sm text-white">
                      {ord.eventTitle}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {ord.quantity}x {ord.tier} • Paid ₹
                      {ord.totalPaid.toLocaleString("en-IN")}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-6">
              <div className="rounded-3xl border border-white/10 bg-zinc-950 p-6 space-y-3">
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Heart className="h-5 w-5 text-[#C5FF00]" />
                  <span>Saved Events ({savedEventIds.length})</span>
                </h2>
                {savedEventIds.length === 0 ? (
                  <p className="text-xs text-zinc-500">No saved events yet.</p>
                ) : (
                  events
                    .filter((e) => savedEventIds.includes(e.id))
                    .map((ev) => (
                      <div
                        key={ev.id}
                        onClick={() => openEventDetails(ev.id)}
                        className="cursor-pointer flex items-center justify-between rounded-xl border border-white/10 bg-black p-3 hover:border-[#C5FF00]/50"
                      >
                        <div>
                          <p className="text-xs font-bold text-white">
                            {ev.title}
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            {ev.date} • {ev.city}
                          </p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-[#C5FF00]" />
                      </div>
                    ))
                )}
              </div>

              <div className="rounded-3xl border border-white/10 bg-zinc-950 p-6 space-y-3">
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Bell className="h-5 w-5 text-[#C5FF00]" />
                  <span>Notifications</span>
                </h2>
                {notifications.length === 0 ? (
                  <p className="text-xs text-zinc-500">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-white/10 bg-black p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-white">
                        <span>{n.title}</span>
                        <span className="text-zinc-500 font-normal">
                          {n.time}
                        </span>
                      </div>
                      <p className="text-zinc-400">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ==========================================
          VIEW 6: TRUST & SAFETY
      ========================================== */}
      {activeTab === "trust" && (
        <main className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-10">
          <div className="space-y-3 border-b border-white/10 pb-8">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#C5FF00]">
              TIXORA Guarantee
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight">
              Verified Passes &amp; Escrow Protection.
            </h1>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                title: "1. Owner-Only Event & Proof Approval",
                desc: "Events are published strictly by the store owner, and ticket listings stay locked until proof is verified.",
              },
              {
                title: "2. Escrow Hold",
                desc: "Payments are held until official ticket transfer is confirmed.",
              },
              {
                title: "3. Fraud Reporting",
                desc: "Flag suspicious listings directly for owner moderation.",
              },
              {
                title: "4. Refund & Dispute Handling",
                desc: "Clear refund support if a pass fails transfer or is cancelled.",
              },
            ].map((policy) => (
              <div
                key={policy.title}
                className="rounded-3xl border border-white/10 bg-zinc-950 p-6 space-y-2"
              >
                <h3 className="text-lg font-black text-[#C5FF00]">
                  {policy.title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {policy.desc}
                </p>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ==========================================
          VIEW 7: OWNER ADMIN CONSOLE (KEY-LOCKED)
      ========================================== */}
      {activeTab === "admin" && (
        <main className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#C5FF00]">
                Store Owner Controls
              </span>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight mt-1">
                TIXORA Admin Console
              </h1>
            </div>

            {isOwnerUnlocked && (
              <button
                type="button"
                onClick={() => setIsOwnerUnlocked(false)}
                className="rounded-xl border border-white/15 bg-zinc-950 px-4 py-2 text-xs font-bold text-zinc-300 hover:text-white"
              >
                Lock Admin
              </button>
            )}
          </div>

          {!isOwnerUnlocked ? (
            <form
              onSubmit={handleUnlockAdmin}
              className="max-w-md rounded-3xl border border-white/15 bg-zinc-950 p-6 sm:p-8 space-y-4"
            >
              <div className="flex items-center gap-2 text-[#C5FF00] text-xs font-bold uppercase tracking-widest">
                <ShieldAlert className="h-4 w-4" />
                <span>Restricted to Store Owner</span>
              </div>
              <h2 className="text-xl font-black text-white">
                Enter Owner Admin Key
              </h2>
              <p className="text-xs text-zinc-400">
                Only you can add events, delete events, and approve or reject
                ticket proofs.
              </p>

              {adminAuthError && (
                <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300">
                  {adminAuthError}
                </p>
              )}

              <input
                type="password"
                value={adminKeyInput}
                onChange={(e) => setAdminKeyInput(e.target.value)}
                placeholder="Owner key"
                className="w-full rounded-xl border border-white/15 bg-black px-4 py-3 text-sm text-white outline-none focus:border-[#C5FF00]"
              />

              <button
                type="submit"
                className="w-full rounded-xl bg-[#C5FF00] py-3 text-xs font-black uppercase tracking-wider text-black hover:brightness-110"
              >
                Unlock Admin Console
              </button>
            </form>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Published Events", value: events.length },
                  {
                    label: "Verified Listings",
                    value: listings.filter(
                      (l) => l.verificationStatus === "VERIFIED"
                    ).length,
                  },
                  {
                    label: "Pending Verifications",
                    value: listings.filter(
                      (l) => l.verificationStatus === "PENDING_VERIFICATION"
                    ).length,
                  },
                  {
                    label: "Reported Listings",
                    value: listings.filter((l) => l.reported).length,
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-white/10 bg-zinc-950 p-5"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                      {kpi.label}
                    </p>
                    <p className="text-2xl sm:text-3xl font-black text-white mt-1">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Owner-Only Add Event Form */}
              <form
                onSubmit={handleOwnerAddEvent}
                className="rounded-3xl border border-white/10 bg-zinc-950 p-6 space-y-4"
              >
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Plus className="h-4 w-4 text-[#C5FF00]" />
                  <span>Add New Event (Owner Only)</span>
                </h2>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    type="text"
                    required
                    value={evtTitle}
                    onChange={(e) => setEvtTitle(e.target.value)}
                    placeholder="Event name"
                    className="rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#C5FF00]"
                  />
                  <input
                    type="text"
                    value={evtArtist}
                    onChange={(e) => setEvtArtist(e.target.value)}
                    placeholder="Artist / performer"
                    className="rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#C5FF00]"
                  />
                  <select
                    value={evtCategory}
                    onChange={(e) =>
                      setEvtCategory(e.target.value as Category)
                    }
                    className="rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#C5FF00]"
                  >
                    {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={evtDate}
                    onChange={(e) => setEvtDate(e.target.value)}
                    placeholder="Date (e.g., Sat, 20 Dec 2026)"
                    className="rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    type="text"
                    required
                    value={evtVenue}
                    onChange={(e) => setEvtVenue(e.target.value)}
                    placeholder="Venue"
                    className="rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#C5FF00]"
                  />
                  <input
                    type="text"
                    required
                    value={evtCity}
                    onChange={(e) => setEvtCity(e.target.value)}
                    placeholder="City"
                    className="rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#C5FF00]"
                  />
                  <input
                    type="number"
                    min={1}
                    required
                    value={evtOriginalPrice}
                    onChange={(e) =>
                      setEvtOriginalPrice(Number(e.target.value))
                    }
                    placeholder="Original price (₹)"
                    className="rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#C5FF00]"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#C5FF00] px-4 py-2.5 text-xs font-black uppercase tracking-wider text-black hover:brightness-110"
                  >
                    Publish Event
                  </button>
                </div>
              </form>

              {/* Manage Published Events */}
              {events.length > 0 && (
                <div className="rounded-3xl border border-white/10 bg-zinc-950 p-6 space-y-3">
                  <h2 className="text-lg font-black text-white">
                    Manage Published Events
                  </h2>
                  <div className="space-y-2">
                    {events.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between rounded-2xl border border-white/10 bg-black px-4 py-3 text-xs"
                      >
                        <div>
                          <span className="font-bold text-white">
                            {ev.title}
                          </span>{" "}
                          <span className="text-zinc-500">
                            • {ev.date} • {ev.venue}, {ev.city}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOwnerDeleteEvent(ev.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-[11px] font-bold text-red-400 hover:bg-red-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Ticket Verification Queue */}
              <div className="rounded-3xl border border-white/10 bg-zinc-950 p-6 space-y-4">
                <h2 className="text-xl font-black text-white">
                  Ticket Verification Queue
                </h2>

                {listings.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    No listings waiting for verification.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {listings.map((item) => {
                      const ev = events.find((e) => e.id === item.eventId);
                      return (
                        <div
                          key={item.id}
                          className="rounded-2xl border border-white/10 bg-black p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-sm text-white">
                                {ev?.title || "Event"} — {item.tier} (
                                {item.quantity} left)
                              </span>
                              <span
                                className={`rounded px-2 py-0.5 text-[10px] font-black ${
                                  item.verificationStatus === "VERIFIED"
                                    ? "bg-[#C5FF00]/15 text-[#C5FF00]"
                                    : item.verificationStatus === "REJECTED"
                                    ? "bg-red-500/15 text-red-400"
                                    : "bg-amber-500/15 text-amber-400"
                                }`}
                              >
                                {item.verificationStatus}
                              </span>
                              {item.reported && (
                                <span className="rounded bg-red-500/20 px-2 py-0.5 text-[10px] font-black text-red-400">
                                  FLAGGED: {item.reportReason}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-zinc-400">
                              Seller: {item.sellerName} • Proof:{" "}
                              <span className="text-white underline">
                                {item.proofFileName}
                              </span>{" "}
                              • Ask: ₹{item.askingPrice.toLocaleString("en-IN")}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleAdminVerify(item.id, "VERIFIED")
                              }
                              className="rounded-xl bg-[#C5FF00] px-4 py-2 text-xs font-black text-black hover:brightness-110"
                            >
                              Approve Proof
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleAdminVerify(item.id, "REJECTED")
                              }
                              className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      )}

      {/* CHECKOUT MODAL */}
      {checkoutListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl border border-white/15 bg-zinc-950 p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setCheckoutListingId(null)}
              className="absolute top-5 right-5 rounded-full bg-zinc-900 p-2 text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {confirmedOrder ? (
              <div className="text-center space-y-4 py-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#C5FF00]/20 text-[#C5FF00]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#C5FF00]">
                  Payment Confirmed • Order {confirmedOrder.id}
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
                  className="w-full rounded-xl bg-[#C5FF00] py-3.5 text-xs font-black uppercase tracking-wider text-black"
                >
                  View in My Purchases
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#C5FF00]">
                    <Lock className="h-3.5 w-3.5" /> TIXORA ESCROW CHECKOUT
                  </span>
                  <h3 className="text-xl font-black text-white mt-1">
                    {checkoutListing.tier}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {checkoutListing.quantity} passes available
                  </p>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black p-4">
                  <span className="text-xs font-bold text-zinc-300">
                    Ticket Quantity
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setCheckoutQty((q) => Math.max(1, q - 1))}
                      className="h-8 w-8 rounded-lg bg-zinc-900 font-bold text-white"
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
                      className="h-8 w-8 rounded-lg bg-zinc-900 font-bold text-white"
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
                    <div className="rounded-2xl border border-white/10 bg-black p-4 space-y-2 text-xs">
                      <div className="flex justify-between text-zinc-400">
                        <span>
                          Tickets ({safeQty} × ₹
                          {checkoutListing.askingPrice.toLocaleString("en-IN")})
                        </span>
                        <span>₹{sub.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>Escrow Fee (8%)</span>
                        <span>₹{fee.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>GST on Fee (18%)</span>
                        <span>₹{gst.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="border-t border-white/10 pt-2 flex justify-between text-base font-black text-white">
                        <span>Total Payable</span>
                        <span className="text-[#C5FF00]">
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
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-bold ${
                      paymentMethod === "upi"
                        ? "border-[#C5FF00] bg-[#C5FF00]/10 text-[#C5FF00]"
                        : "border-white/10 bg-black text-zinc-400"
                    }`}
                  >
                    <Smartphone className="h-4 w-4" /> UPI Instant
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-bold ${
                      paymentMethod === "card"
                        ? "border-[#C5FF00] bg-[#C5FF00]/10 text-[#C5FF00]"
                        : "border-white/10 bg-black text-zinc-400"
                    }`}
                  >
                    <CreditCard className="h-4 w-4" /> Card
                  </button>
                </div>

                <button
                  type="button"
                  disabled={paymentProcessing}
                  onClick={handleConfirmPayment}
                  className="w-full rounded-xl bg-[#C5FF00] py-4 text-xs font-black uppercase tracking-wider text-black hover:brightness-110 disabled:opacity-50"
                >
                  {paymentProcessing
                    ? "Confirming Escrow Payment..."
                    : "Confirm & Pay Securely"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FRAUD REPORT MODAL */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <form
            onSubmit={handleReportSubmit}
            className="relative w-full max-w-md rounded-3xl border border-white/15 bg-zinc-950 p-6 space-y-4"
          >
            <button
              type="button"
              onClick={() => setReportTargetId(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-lg font-black text-white">Report Listing</h3>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black px-3 py-2.5 text-xs text-white"
            >
              <option>Suspected duplicate barcode / unverified screenshot</option>
              <option>Seller asking for off-platform UPI payment</option>
              <option>Incorrect seat tier or date details</option>
            </select>
            <button
              type="submit"
              className="w-full rounded-xl bg-red-500 py-3 text-xs font-black uppercase tracking-wider text-white"
            >
              Submit Report
            </button>
          </form>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-20 border-t border-white/10 bg-black py-10 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="font-black tracking-widest text-white">
              TIXORA
            </span>
            <span>— Missed the drop? Get back in.</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveTab("trust")}
              className="hover:text-[#C5FF00]"
            >
              Buyer Protection
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("sell")}
              className="hover:text-[#C5FF00]"
            >
              Seller Terms
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("admin")}
              className="hover:text-[#C5FF00]"
            >
              Admin Console
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}