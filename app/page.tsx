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
  LogOut,
  UserPlus,
  LogIn,
} from "lucide-react";

// ==========================================
// 1. STRICT TYPESCRIPT INTERFACES
// ==========================================
type Category =
  | "Concerts"
  | "Music Festivals"
  | "Nightlife"
  | "DJ Events"
  | "Sports"
  | "Comedy & Entertainment";

type VerificationStatus = "VERIFIED" | "PENDING_VERIFICATION" | "REJECTED";

interface UserAccountRecord {
  id: string;
  fullName: string;
  email: string;
  password: string;
  city: string;
  handle: string;
  role: "user" | "admin";
  kycVerified: boolean;
  upiId: string;
  eligibleBalance: number;
  withdrawnTotal: number;
  savedEventIds: string[];
  orders: OrderRecord[];
  notifications: AppNotification[];
}

interface TicketListing {
  id: string;
  eventId: string;
  sellerId: string;
  sellerName: string;
  sellerHandle: string;
  sellerVerified: boolean;
  sellerRating: number;
  sellerSales: number;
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
  sellerName: string;
}

interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
}

// ==========================================
// 2. INITIAL EVENTS & LISTINGS (NO MOCK USER)
// ==========================================
const INITIAL_EVENTS: EventItem[] = [
  {
    id: "evt-1",
    title: "AFTERLIFE: ODYSSEY INDIA",
    artist: "Tale Of Us • Anyma",
    category: "DJ Events",
    date: "Sat, 20 Dec 2026",
    dateFilter: "This Week",
    time: "4:00 PM IST",
    venue: "NICE Grounds",
    city: "Bengaluru",
    originalPrice: 6500,
    posterGradient: "from-zinc-900 via-neutral-900 to-black",
    badgeText: "SOLD OUT IN 4 MINS",
    description:
      "Immersive visual and melodic techno odyssey featuring custom monolith stage architecture and spatial sound design.",
  },
  {
    id: "evt-2",
    title: "FRED AGAIN.. LIVE TOUR",
    artist: "Fred again..",
    category: "Concerts",
    date: "Fri, 26 Dec 2026",
    dateFilter: "This Month",
    time: "7:00 PM IST",
    venue: "Mahalaxmi Racecourse",
    city: "Mumbai",
    originalPrice: 5500,
    posterGradient: "from-emerald-950/60 via-zinc-900 to-black",
    badgeText: "HIGH DEMAND",
    description:
      "USB live set experience with multi-deck improvisation, raw vocal stems, and 360-degree crowd intimacy.",
  },
  {
    id: "evt-3",
    title: "SUNBURN FESTIVAL 2026",
    artist: "Charlotte de Witte • Martin Garrix",
    category: "Music Festivals",
    date: "Tue, 29 Dec 2026",
    dateFilter: "This Month",
    time: "2:00 PM IST",
    venue: "Vagator Hilltop",
    city: "Goa",
    originalPrice: 9000,
    posterGradient: "from-lime-950/50 via-zinc-900 to-black",
    badgeText: "3-DAY FESTIVAL PASS",
    description:
      "Asia's flagship electronic music gathering on the cliffs of Vagator with 4 main arenas and sunset sessions.",
  },
  {
    id: "evt-4",
    title: "RCB VS MI — SEASON OPENER",
    artist: "Indian Premier League",
    category: "Sports",
    date: "Sun, 17 Jan 2027",
    dateFilter: "Next Month",
    time: "7:30 PM IST",
    venue: "M. Chinnaswamy Stadium",
    city: "Bengaluru",
    originalPrice: 4800,
    posterGradient: "from-red-950/40 via-zinc-900 to-black",
    badgeText: "SOLD OUT",
    description:
      "Prime lower-tier hospitality and stand seating under floodlights at Bengaluru's iconic cricket fortress.",
  },
  {
    id: "evt-5",
    title: "BOILER ROOM: UNDERGROUND",
    artist: "Peggy Gou • Yung Singh",
    category: "Nightlife",
    date: "Sat, 19 Dec 2026",
    dateFilter: "This Week",
    time: "9:30 PM IST",
    venue: "Secret Warehouse, Indiranagar",
    city: "Bengaluru",
    originalPrice: 3500,
    posterGradient: "from-neutral-800/60 via-zinc-950 to-black",
    badgeText: "GUESTLIST CLOSED",
    description:
      "Sweaty, no-cameras-on-the-floor warehouse session broadcasted globally from East Bengaluru.",
  },
  {
    id: "evt-6",
    title: "ZAKIR KHAN: TATHASTU SPECIAL",
    artist: "Zakir Khan",
    category: "Comedy & Entertainment",
    date: "Sun, 10 Jan 2027",
    dateFilter: "Next Month",
    time: "8:00 PM IST",
    venue: "JLN Indoor Stadium",
    city: "Delhi NCR",
    originalPrice: 2500,
    posterGradient: "from-amber-950/40 via-zinc-900 to-black",
    badgeText: "FINAL SHOW",
    description:
      "An intimate evening of storytelling, poetry, and signature observational comedy in New Delhi.",
  },
];

const INITIAL_LISTINGS: TicketListing[] = [
  {
    id: "lst-101",
    eventId: "evt-1",
    sellerId: "seed-seller-1",
    sellerName: "Aarav Mehta",
    sellerHandle: "@aarav.blr",
    sellerVerified: true,
    sellerRating: 4.9,
    sellerSales: 14,
    tier: "VIP Deck Standing",
    section: "Zone A - Elevated",
    quantity: 2,
    originalPrice: 6500,
    askingPrice: 5499,
    verificationStatus: "VERIFIED",
    proofFileName: "bms_invoice_afterlife_8821.pdf",
    transferMethod: "Official App Transfer",
  },
  {
    id: "lst-102",
    eventId: "evt-1",
    sellerId: "seed-seller-2",
    sellerName: "Riya Kapoor",
    sellerHandle: "@riyak",
    sellerVerified: true,
    sellerRating: 5.0,
    sellerSales: 8,
    tier: "General Admission Phase 2",
    section: "Main Arena",
    quantity: 3,
    originalPrice: 4500,
    askingPrice: 3899,
    verificationStatus: "VERIFIED",
    proofFileName: "district_qr_proof_991.png",
    transferMethod: "Instant QR + App Transfer",
  },
  {
    id: "lst-103",
    eventId: "evt-2",
    sellerId: "seed-seller-3",
    sellerName: "Kabir Malhotra",
    sellerHandle: "@kabirm",
    sellerVerified: true,
    sellerRating: 4.8,
    sellerSales: 21,
    tier: "Fanpit Front Stage",
    section: "Pit Left",
    quantity: 2,
    originalPrice: 5500,
    askingPrice: 4799,
    verificationStatus: "VERIFIED",
    proofFileName: "bms_fredagain_pass.pdf",
    transferMethod: "Official App Transfer",
  },
  {
    id: "lst-104",
    eventId: "evt-3",
    sellerId: "seed-seller-4",
    sellerName: "Devansh Nair",
    sellerHandle: "@dev_goa",
    sellerVerified: true,
    sellerRating: 4.9,
    sellerSales: 11,
    tier: "VIP 3-Day Festival Pass",
    section: "VIP Lounge + Express Entry",
    quantity: 4,
    originalPrice: 9000,
    askingPrice: 7499,
    verificationStatus: "VERIFIED",
    proofFileName: "sunburn_vip_receipt.pdf",
    transferMethod: "Wristband Pickup Code",
  },
  {
    id: "lst-105",
    eventId: "evt-4",
    sellerId: "seed-seller-5",
    sellerName: "Siddharth Rao",
    sellerHandle: "@sidrao",
    sellerVerified: true,
    sellerRating: 4.9,
    sellerSales: 19,
    tier: "Puma B Stand Lower",
    section: "Row D • Seats 14-15",
    quantity: 2,
    originalPrice: 4800,
    askingPrice: 4299,
    verificationStatus: "VERIFIED",
    proofFileName: "rcb_insider_booking.pdf",
    transferMethod: "F2F / Courier Handover",
  },
  {
    id: "lst-106",
    eventId: "evt-5",
    sellerId: "seed-seller-6",
    sellerName: "Ananya Verma",
    sellerHandle: "@ananya_v",
    sellerVerified: false,
    sellerRating: 4.5,
    sellerSales: 1,
    tier: "Full Night Access",
    section: "Main Floor",
    quantity: 2,
    originalPrice: 3500,
    askingPrice: 2999,
    verificationStatus: "PENDING_VERIFICATION",
    proofFileName: "dice_ticket_screenshot.jpg",
    transferMethod: "Dice App Transfer",
  },
  {
    id: "lst-107",
    eventId: "evt-6",
    sellerId: "seed-seller-7",
    sellerName: "Rohan Sharma",
    sellerHandle: "@rohan_del",
    sellerVerified: true,
    sellerRating: 4.7,
    sellerSales: 6,
    tier: "Platinum Row C",
    section: "Center Stage View",
    quantity: 2,
    originalPrice: 2500,
    askingPrice: 1999,
    verificationStatus: "VERIFIED",
    proofFileName: "bms_zakir_del_441.pdf",
    transferMethod: "Instant M-Ticket QR",
  },
];

const CATEGORIES: ("All" | Category)[] = [
  "All",
  "Concerts",
  "Music Festivals",
  "Nightlife",
  "DJ Events",
  "Sports",
  "Comedy & Entertainment",
];

type ActiveTab =
  | "home"
  | "explore"
  | "event-detail"
  | "sell"
  | "account"
  | "trust"
  | "admin";

const USERS_DB_KEY = "tixora_users_db_v1";
const SESSION_KEY = "tixora_active_session_id_v1";

function buildHandleFromEmail(email: string): string {
  const prefix = email
    .split("@")[0]
    .replace(/[^a-zA-Z0-9._]/g, "")
    .toLowerCase();
  return `@${prefix || "member"}`;
}

export default function TixoraMarketplace() {
  // User Database & Active Session State (Never pre-logged in)
  const [usersDb, setUsersDb] = useState<UserAccountRecord[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState<boolean>(false);

  // Auth Form State (Login & Sign Up)
  const [authViewMode, setAuthViewMode] = useState<"login" | "signup">("login");
  const [authName, setAuthName] = useState<string>("");
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [authCity, setAuthCity] = useState<string>("Bengaluru");
  const [authError, setAuthError] = useState<string | null>(null);

  // Navigation & Listings State
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [selectedEventId, setSelectedEventId] = useState<string>("evt-1");
  const [events] = useState<EventItem[]>(INITIAL_EVENTS);
  const [listings, setListings] = useState<TicketListing[]>(INITIAL_LISTINGS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Search & Explore Filter State
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedCity, setSelectedCity] = useState<string>("All");
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);

  // Seller Create Listing Form State
  const [newEventId, setNewEventId] = useState<string>("evt-1");
  const [newCategory, setNewCategory] = useState<Category>("DJ Events");
  const [newTier, setNewTier] = useState<string>("");
  const [newSection, setNewSection] = useState<string>("");
  const [newQuantity, setNewQuantity] = useState<number>(2);
  const [newOriginalPrice, setNewOriginalPrice] = useState<number>(5000);
  const [newAskingPrice, setNewAskingPrice] = useState<number>(4499);
  const [newProofName, setNewProofName] = useState<string>("");

  // Checkout Modal State
  const [checkoutListing, setCheckoutListing] = useState<TicketListing | null>(
    null
  );
  const [checkoutQty, setCheckoutQty] = useState<number>(1);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card">("upi");
  const [paymentProcessing, setPaymentProcessing] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(
    null
  );

  // Report Fraud Modal State
  const [reportTarget, setReportTarget] = useState<TicketListing | null>(null);
  const [reportReason, setReportReason] = useState<string>(
    "Suspected duplicate barcode / unverified screenshot"
  );

  // Load persisted users DB and session on mount (no auto-login fallback)
  useEffect(() => {
    try {
      const rawDb = window.localStorage.getItem(USERS_DB_KEY);
      if (rawDb) {
        const parsed = JSON.parse(rawDb) as UserAccountRecord[];
        if (Array.isArray(parsed)) {
          setUsersDb(parsed);
        }
      }
      const savedSessionId = window.localStorage.getItem(SESSION_KEY);
      if (savedSessionId) {
        setCurrentUserId(savedSessionId);
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Sync user database to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(USERS_DB_KEY, JSON.stringify(usersDb));
    } catch {
      // Ignore storage write errors
    }
  }, [usersDb, hydrated]);

  // Derived active user strictly from authenticated user record
  const activeUser: UserAccountRecord | null = useMemo(() => {
    if (!currentUserId) return null;
    return usersDb.find((u) => u.id === currentUserId) || null;
  }, [currentUserId, usersDb]);

  const isAuthenticated = Boolean(activeUser);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const updateActiveUserRecord = (
    updater: (user: UserAccountRecord) => UserAccountRecord
  ) => {
    if (!currentUserId) return;
    setUsersDb((prev) =>
      prev.map((u) => (u.id === currentUserId ? updater(u) : u))
    );
  };

  // Sign Up Handler (Creates a brand-new user record in DB & starts session)
  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const trimmedEmail = authEmail.trim().toLowerCase();
    const trimmedName = authName.trim();

    if (!trimmedName || !trimmedEmail || !authPassword.trim()) {
      setAuthError("Please fill in your name, email, and password.");
      return;
    }

    const exists = usersDb.some((u) => u.email === trimmedEmail);
    if (exists) {
      setAuthError("An account with this email already exists. Please sign in.");
      return;
    }

    const newUser: UserAccountRecord = {
      id: `usr-${Date.now().toString(36)}`,
      fullName: trimmedName,
      email: trimmedEmail,
      password: authPassword,
      city: authCity,
      handle: buildHandleFromEmail(trimmedEmail),
      role: trimmedEmail.startsWith("admin@") ? "admin" : "user",
      kycVerified: false,
      upiId: "",
      eligibleBalance: 0,
      withdrawnTotal: 0,
      savedEventIds: [],
      orders: [],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: "Welcome to TIXORA",
          message:
            "Your account is active. Complete KYC in Seller Studio before listing passes.",
          time: "Just now",
          unread: true,
        },
      ],
    };

    setUsersDb((prev) => [...prev, newUser]);
    setCurrentUserId(newUser.id);
    window.localStorage.setItem(SESSION_KEY, newUser.id);
    setAuthName("");
    setAuthEmail("");
    setAuthPassword("");
    setActiveTab("home");
    showToast(`Account created for ${newUser.fullName}`);
  };

  // Login Handler (Authenticates strictly against user database record)
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const trimmedEmail = authEmail.trim().toLowerCase();
    if (!trimmedEmail || !authPassword.trim()) {
      setAuthError("Please enter your email and password.");
      return;
    }

    const matchedUser = usersDb.find(
      (u) => u.email === trimmedEmail && u.password === authPassword
    );

    if (!matchedUser) {
      setAuthError(
        "Invalid credentials or no account found for this email. Create an account to continue."
      );
      return;
    }

    setCurrentUserId(matchedUser.id);
    window.localStorage.setItem(SESSION_KEY, matchedUser.id);
    setAuthEmail("");
    setAuthPassword("");
    setActiveTab("home");
    showToast(`Welcome back, ${matchedUser.fullName}`);
  };

  // Logout Handler (Clears active session completely)
  const handleLogout = () => {
    setCurrentUserId(null);
    setCheckoutListing(null);
    setReportTarget(null);
    setActiveTab("home");
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage error
    }
    showToast("You have been logged out.");
  };

  // Filtered Events for Explore & Search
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
      const matchesCity = selectedCity === "All" || ev.city === selectedCity;
      const matchesDate =
        selectedDateFilter === "All" || ev.dateFilter === selectedDateFilter;

      const eventListings = listings.filter((l) => l.eventId === ev.id);
      const lowestPrice =
        eventListings.length > 0
          ? Math.min(...eventListings.map((l) => l.askingPrice))
          : ev.originalPrice;

      const matchesPrice = lowestPrice <= maxPrice;
      const hasVerified = eventListings.some(
        (l) => l.verificationStatus === "VERIFIED"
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
    events.find((e) => e.id === selectedEventId) || events[0];

  const activeEventListings = listings.filter(
    (l) => l.eventId === activeEvent.id && l.quantity > 0
  );

  const openEventDetails = (eventId: string) => {
    setSelectedEventId(eventId);
    setActiveTab("event-detail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleSaveEvent = (eventId: string) => {
    if (!activeUser) return;
    const alreadySaved = activeUser.savedEventIds.includes(eventId);
    updateActiveUserRecord((u) => ({
      ...u,
      savedEventIds: alreadySaved
        ? u.savedEventIds.filter((id) => id !== eventId)
        : [...u.savedEventIds, eventId],
    }));
    showToast(
      alreadySaved ? "Removed from Saved Events" : "Saved to your watchlist"
    );
  };

  // Seller Submits New Ticket Listing (Starts PENDING_VERIFICATION)
  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUser) return;
    if (!newTier.trim() || !newProofName.trim()) {
      showToast("Please upload ownership proof and enter ticket tier.");
      return;
    }

    const created: TicketListing = {
      id: `lst-${Date.now().toString().slice(-4)}`,
      eventId: newEventId,
      sellerId: activeUser.id,
      sellerName: activeUser.fullName,
      sellerHandle: activeUser.handle,
      sellerVerified: activeUser.kycVerified,
      sellerRating: 5.0,
      sellerSales: activeUser.orders.length,
      tier: newTier.trim(),
      section: newSection.trim() || "Standard Allocation",
      quantity: newQuantity,
      originalPrice: newOriginalPrice,
      askingPrice: newAskingPrice,
      verificationStatus: "PENDING_VERIFICATION",
      proofFileName: newProofName,
      transferMethod: "Official App Transfer",
    };

    setListings((prev) => [created, ...prev]);
    setNewTier("");
    setNewSection("");
    setNewProofName("");
    showToast(
      "Listing submitted! Status is PENDING until TIXORA verifies your ownership proof."
    );
  };

  const startCheckout = (listing: TicketListing) => {
    if (listing.verificationStatus !== "VERIFIED") {
      showToast(
        "Blocked: Unverified tickets cannot be purchased until verification passes."
      );
      return;
    }
    setCheckoutListing(listing);
    setCheckoutQty(1);
    setConfirmedOrder(null);
    setPaymentProcessing(false);
  };

  const handleConfirmPayment = () => {
    if (!checkoutListing || !activeUser) return;
    setPaymentProcessing(true);

    setTimeout(() => {
      const subtotal = checkoutListing.askingPrice * checkoutQty;
      const buyerFee = Math.round(subtotal * 0.08);
      const gst = Math.round(buyerFee * 0.18);
      const totalPaid = subtotal + buyerFee + gst;

      const eventObj = events.find((e) => e.id === checkoutListing.eventId);

      const order: OrderRecord = {
        id: `TXR-${Math.floor(10000 + Math.random() * 90000)}`,
        eventTitle: eventObj ? eventObj.title : "Verified Event Pass",
        tier: checkoutListing.tier,
        quantity: checkoutQty,
        totalPaid,
        date: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        status: "CONFIRMED_ESCROW",
        sellerName: checkoutListing.sellerName,
      };

      updateActiveUserRecord((u) => ({
        ...u,
        orders: [order, ...u.orders],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: "Payment Confirmed — Escrow Locked",
            message: `Order ${order.id} for ${order.eventTitle} is confirmed. Transfer initiated.`,
            time: "Just now",
            unread: true,
          },
          ...u.notifications,
        ],
      }));

      setListings((prev) =>
        prev.map((item) =>
          item.id === checkoutListing.id
            ? { ...item, quantity: Math.max(0, item.quantity - checkoutQty) }
            : item
        )
      );

      setPaymentProcessing(false);
      setConfirmedOrder(order);
      showToast("Payment confirmed! Order added to My Purchases.");
    }, 900);
  };

  const handleAdminVerify = (
    listingId: string,
    decision: "VERIFIED" | "REJECTED"
  ) => {
    setListings((prev) =>
      prev.map((l) =>
        l.id === listingId
          ? { ...l, verificationStatus: decision, reported: false }
          : l
      )
    );
    showToast(
      decision === "VERIFIED"
        ? "Ticket proof approved — Verified badge is now live."
        : "Listing rejected and hidden from buyers."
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
    setReportTarget(null);
    showToast("Fraud report flagged for TIXORA Trust & Safety review.");
  };

  const handleWithdrawEarnings = () => {
    if (!activeUser || activeUser.eligibleBalance <= 0) return;
    const targetUpi = activeUser.upiId.trim();
    if (!targetUpi) {
      showToast("Enter a valid UPI ID before withdrawing.");
      return;
    }
    const amount = activeUser.eligibleBalance;
    updateActiveUserRecord((u) => ({
      ...u,
      withdrawnTotal: u.withdrawnTotal + amount,
      eligibleBalance: 0,
    }));
    showToast(
      `₹${amount.toLocaleString("en-IN")} sent via IMPS/UPI to ${targetUpi}`
    );
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center text-xs uppercase tracking-widest text-zinc-400">
        Loading TIXORA...
      </div>
    );
  }

  // ==========================================
  // UNAUTHENTICATED GATE: LOGIN / SIGN UP VIEW
  // ==========================================
  if (!isAuthenticated || !activeUser) {
    return (
      <div className="min-h-screen bg-[#080808] text-white font-sans selection:bg-[#C5FF00] selection:text-black flex flex-col justify-between">
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-[#C5FF00]/40 bg-zinc-950/95 px-5 py-3.5 text-xs sm:text-sm font-semibold text-white">
            <span className="h-2.5 w-2.5 rounded-full bg-[#C5FF00]" />
            <span>{toastMessage}</span>
          </div>
        )}

        <header className="border-b border-white/10 bg-[#080808]/90">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C5FF00] text-black font-black text-lg tracking-tighter">
                TX
              </div>
              <div>
                <span className="text-xl font-black tracking-[0.18em] text-white">
                  TIXORA
                </span>
                <span className="hidden sm:inline-block ml-3 text-[11px] uppercase tracking-widest text-zinc-500">
                  Missed the drop? Get back in.
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-950 p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthViewMode("login");
                  setAuthError(null);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  authViewMode === "login"
                    ? "bg-[#C5FF00] text-black"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthViewMode("signup");
                  setAuthError(null);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  authViewMode === "signup"
                    ? "bg-[#C5FF00] text-black"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Sign Up
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-12 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C5FF00]/30 bg-[#C5FF00]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#C5FF00]">
              <ShieldCheck className="h-4 w-4" />
              <span>Account Required • Private Session Isolation</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tighter leading-[0.96] text-white">
              THE SHOW ISN&apos;T{" "}
              <span className="text-[#C5FF00] italic">OVER.</span>
            </h1>

            <p className="text-sm sm:text-lg text-zinc-400 max-w-xl leading-relaxed">
              Sign in or create your TIXORA account to access verified resale
              passes, list tickets for verification, manage escrow orders, and
              keep your account data strictly separate.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-zinc-950 p-6 sm:p-8 shadow-2xl space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-white">
                    {authViewMode === "login"
                      ? "Sign In to TIXORA"
                      : "Create Your Account"}
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    {authViewMode === "login"
                      ? "Authenticate with your registered account credentials."
                      : "Register a new account with isolated session data."}
                  </p>
                </div>
                {authViewMode === "login" ? (
                  <LogIn className="h-5 w-5 text-[#C5FF00]" />
                ) : (
                  <UserPlus className="h-5 w-5 text-[#C5FF00]" />
                )}
              </div>

              {authError && (
                <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-semibold text-red-300">
                  {authError}
                </div>
              )}

              <form
                onSubmit={
                  authViewMode === "login" ? handleLogin : handleSignUp
                }
                className="space-y-4"
              >
                {authViewMode === "signup" && (
                  <>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full rounded-xl border border-white/15 bg-black px-4 py-3 text-sm text-white outline-none focus:border-[#C5FF00]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                        City
                      </label>
                      <select
                        value={authCity}
                        onChange={(e) => setAuthCity(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-black px-4 py-3 text-sm text-white outline-none focus:border-[#C5FF00]"
                      >
                        <option value="Bengaluru">Bengaluru</option>
                        <option value="Mumbai">Mumbai</option>
                        <option value="Goa">Goa</option>
                        <option value="Delhi NCR">Delhi NCR</option>
                      </select>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/15 bg-black px-4 py-3 text-sm text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-white/15 bg-black px-4 py-3 text-sm text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#C5FF00] py-3.5 text-xs font-black uppercase tracking-wider text-black hover:brightness-110 transition-all"
                >
                  {authViewMode === "login" ? "Log In" : "Create Account"}
                </button>
              </form>

              <div className="pt-2 border-t border-white/10 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setAuthViewMode((m) =>
                      m === "login" ? "signup" : "login"
                    );
                    setAuthError(null);
                  }}
                  className="text-xs text-zinc-400 hover:text-[#C5FF00] transition-colors"
                >
                  {authViewMode === "login"
                    ? "New to TIXORA? Create an account"
                    : "Already registered? Log in instead"}
                </button>
              </div>
            </div>
          </div>
        </main>

        <footer className="border-t border-white/10 bg-black py-6 px-4 sm:px-6 text-center text-xs text-zinc-500">
          TIXORA — Missed the drop? Get back in.
        </footer>
      </div>
    );
  }

  // ==========================================
  // AUTHENTICATED APPLICATION SHELL
  // ==========================================
  const unreadCount = activeUser.notifications.filter((n) => n.unread).length;
  const userInitials = activeUser.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="min-h-screen bg-[#080808] text-white font-sans selection:bg-[#C5FF00] selection:text-black">
      {/* TOAST NOTIFICATION */}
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

          {/* Primary Nav Links */}
          <nav className="hidden md:flex items-center gap-1 rounded-2xl border border-white/10 bg-zinc-950/80 p-1">
            {[
              { id: "home", label: "Home" },
              { id: "explore", label: "Explore Events" },
              { id: "sell", label: "Sell Tickets" },
              { id: "trust", label: "Trust & Safety" },
              { id: "account", label: "Account" },
              ...(activeUser.role === "admin"
                ? [{ id: "admin", label: "Admin Console" }]
                : []),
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

          {/* Right Controls: Notifications, Authenticated Profile & Logout */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                updateActiveUserRecord((u) => ({
                  ...u,
                  notifications: u.notifications.map((n) => ({
                    ...n,
                    unread: false,
                  })),
                }));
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

            <button
              type="button"
              onClick={() => setActiveTab("account")}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-900/80 px-3.5 py-2 text-xs font-bold text-white hover:border-[#C5FF00]/50 transition-all"
            >
              <span className="h-2 w-2 rounded-full bg-[#C5FF00]" />
              <span>{activeUser.fullName}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-950 px-3 py-2 text-xs font-bold text-zinc-400 hover:border-red-500/40 hover:text-red-400 transition-all"
              title="Log Out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="flex md:hidden items-center gap-1.5 overflow-x-auto border-t border-white/10 px-4 py-2.5">
          {[
            { id: "home", label: "Home" },
            { id: "explore", label: "Explore" },
            { id: "sell", label: "Sell" },
            { id: "trust", label: "Safety" },
            { id: "account", label: "Account" },
            ...(activeUser.role === "admin"
              ? [{ id: "admin", label: "Admin" }]
              : []),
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
                  Every pass is manually verified for ownership before listing
                  and backed by TIXORA Buyer Escrow.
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
                  Curated Access
                </p>
                <h2 className="text-3xl sm:text-4xl font-black tracking-tight mt-1">
                  Featured Sold-Out Drops
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("explore")}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-[#C5FF00] transition-colors"
              >
                <span>View All {events.length} Events</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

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
                      <div className="absolute -right-8 -bottom-8 text-[110px] font-black text-white/[0.03] select-none leading-none">
                        TX
                      </div>

                      <div className="flex items-center justify-between z-10">
                        <span className="rounded-lg bg-black/80 border border-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#C5FF00]">
                          {ev.badgeText}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#C5FF00] px-2.5 py-1 text-[10px] font-black text-black">
                          <ShieldCheck className="h-3 w-3" /> VERIFIED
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
                          <span className="text-[11px] text-zinc-500 ml-1">
                            onwards
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="block text-xs font-bold text-[#C5FF00]">
                            {totalQty} passes left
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
          </section>
        </main>
      )}

      {/* ==========================================
          VIEW 2: EXPLORE EVENTS
      ========================================== */}
      {activeTab === "explore" && (
        <main className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C5FF00]">
                Event Discovery
              </p>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight mt-1">
                Explore Verified Drops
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
                <option value="Bengaluru">Bengaluru</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Goa">Goa</option>
                <option value="Delhi NCR">Delhi NCR</option>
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
                Max Resale Price: ₹{maxPrice.toLocaleString("en-IN")}
              </label>
              <input
                type="range"
                min={1500}
                max={10000}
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

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((ev) => {
              const evListings = listings.filter((l) => l.eventId === ev.id);
              const verifiedListings = evListings.filter(
                (l) => l.verificationStatus === "VERIFIED"
              );
              const lowestAsk =
                evListings.length > 0
                  ? Math.min(...evListings.map((l) => l.askingPrice))
                  : ev.originalPrice;
              const qtyAvailable = evListings.reduce(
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
                              activeUser.savedEventIds.includes(ev.id)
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
                            Verification Pending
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
                Available Resale Passes ({activeEventListings.length})
              </h2>
              <span className="text-xs text-zinc-400">
                All prices include escrow protection eligibility
              </span>
            </div>

            {activeEventListings.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-zinc-950 p-10 text-center text-zinc-400 text-sm">
                No active resale listings for this event right now.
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
                              <ShieldCheck className="h-3.5 w-3.5" /> VERIFIED
                              PASS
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
                            </strong>{" "}
                            ({item.sellerHandle})
                          </span>
                          <span>
                            ★ {item.sellerRating} ({item.sellerSales} completed
                            transfers)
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
                            + ₹{estFee} escrow fee • {item.quantity} available
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setReportTarget(item)}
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
        </main>
      )}

      {/* ==========================================
          VIEW 4: SELL TICKETS DASHBOARD
      ========================================== */}
      {activeTab === "sell" && (
        <main className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C5FF00]">
                Seller Studio
              </p>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight mt-1">
                List &amp; Cash Out Safely
              </h1>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-zinc-950 px-4 py-3">
              <ShieldCheck
                className={`h-5 w-5 ${
                  activeUser.kycVerified ? "text-[#C5FF00]" : "text-amber-400"
                }`}
              />
              <div className="text-xs">
                <p className="font-bold text-white">
                  Seller Identity:{" "}
                  {activeUser.kycVerified ? "KYC Verified" : "Unverified"}
                </p>
                <p className="text-zinc-500">
                  All new listings require proof audit before going live
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-[#C5FF00]/30 bg-zinc-950 p-6 space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                Eligible to Withdraw
              </span>
              <div className="text-3xl font-black text-[#C5FF00]">
                ₹{activeUser.eligibleBalance.toLocaleString("en-IN")}
              </div>
              <div className="pt-2 flex items-center gap-2">
                <input
                  type="text"
                  value={activeUser.upiId}
                  onChange={(e) =>
                    updateActiveUserRecord((u) => ({
                      ...u,
                      upiId: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-xs text-white outline-none"
                  placeholder="Enter your UPI ID"
                />
                <button
                  type="button"
                  onClick={handleWithdrawEarnings}
                  disabled={activeUser.eligibleBalance <= 0}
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
                ₹{activeUser.withdrawnTotal.toLocaleString("en-IN")}
              </div>
              <p className="text-xs text-zinc-500">
                Settled via Instant IMPS / UPI
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-zinc-950 p-6 space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                Your Active Listings
              </span>
              <div className="text-3xl font-black text-white">
                {listings.filter((l) => l.sellerId === activeUser.id).length}
              </div>
              <p className="text-xs text-zinc-500">
                Account: {activeUser.handle}
              </p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateListing}
              className="lg:col-span-7 rounded-3xl border border-white/10 bg-zinc-950 p-6 sm:p-8 space-y-5"
            >
              <h2 className="text-xl font-black text-white">
                Create New Ticket Listing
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
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title} ({ev.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Ticket Category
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
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Pass Tier / Stand Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newTier}
                    onChange={(e) => setNewTier(e.target.value)}
                    placeholder="e.g., VIP Phase 2 or Puma B Stand"
                    className="w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Row / Zone Details
                  </label>
                  <input
                    type="text"
                    value={newSection}
                    onChange={(e) => setNewSection(e.target.value)}
                    placeholder="e.g., Row G, Seats 11-12"
                    className="w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    required
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Original MRP (₹)
                  </label>
                  <input
                    type="number"
                    min={100}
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
                    Your Selling Price (₹)
                  </label>
                  <input
                    type="number"
                    min={100}
                    required
                    value={newAskingPrice}
                    onChange={(e) => setNewAskingPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#C5FF00]/50 bg-black px-3.5 py-2.5 text-sm font-bold text-white outline-none focus:border-[#C5FF00]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Proof of Ticket Ownership (PDF Invoice / App Booking ID)
                </label>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-white/25 bg-black p-4">
                  <div className="flex items-center gap-3">
                    <Upload className="h-5 w-5 text-[#C5FF00]" />
                    <span className="text-xs text-zinc-300">
                      {newProofName ||
                        "Select booking PDF or screenshot (No barcode exposed publicly)"}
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

              <div className="rounded-xl bg-zinc-900/80 p-4 flex items-center justify-between text-xs">
                <span className="text-zinc-400">
                  Net Seller Payout per pass (after 5% seller fee):
                </span>
                <span className="text-base font-black text-[#C5FF00]">
                  ₹{Math.round(newAskingPrice * 0.95).toLocaleString("en-IN")}
                </span>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#C5FF00] py-3.5 text-sm font-black uppercase tracking-wider text-black hover:brightness-110 transition-all"
              >
                Submit Listing for Verification
              </button>
            </form>

            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-xl font-black text-white">
                Your Listing Queue
              </h2>
              {listings.filter((l) => l.sellerId === activeUser.id).length ===
              0 ? (
                <div className="rounded-2xl border border-white/10 bg-zinc-950 p-6 text-xs text-zinc-400">
                  You haven&apos;t listed any tickets yet under{" "}
                  {activeUser.fullName}.
                </div>
              ) : (
                listings
                  .filter((l) => l.sellerId === activeUser.id)
                  .map((lst) => {
                    const ev = events.find((e) => e.id === lst.eventId);
                    return (
                      <div
                        key={lst.id}
                        className="rounded-2xl border border-white/10 bg-zinc-950 p-5 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-zinc-400">
                            {ev?.title}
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
                          {lst.tier} ({lst.quantity}x)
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
          VIEW 5: USER ACCOUNT HUB
      ========================================== */}
      {activeTab === "account" && (
        <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-white/10 bg-zinc-950 p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C5FF00] text-black font-black text-xl">
                {userInitials || "TX"}
              </div>
              <div>
                <h1 className="text-2xl font-black text-white">
                  {activeUser.fullName}
                </h1>
                <p className="text-xs text-zinc-400">
                  {activeUser.email} • {activeUser.city} • {activeUser.handle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20"
              >
                Sign Out
              </button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-zinc-950 p-6 space-y-4">
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Ticket className="h-5 w-5 text-[#C5FF00]" />
                <span>My Purchases ({activeUser.orders.length})</span>
              </h2>
              {activeUser.orders.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  No purchases recorded on this account yet.
                </p>
              ) : (
                activeUser.orders.map((ord) => (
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
                  <span>
                    Saved Events ({activeUser.savedEventIds.length})
                  </span>
                </h2>
                {activeUser.savedEventIds.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    No saved events yet.
                  </p>
                ) : (
                  events
                    .filter((e) => activeUser.savedEventIds.includes(e.id))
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
                  <span>Recent Alerts</span>
                </h2>
                {activeUser.notifications.map((n) => (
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
                ))}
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
              Zero Fake Passes. Full Escrow Protection.
            </h1>
            <p className="text-sm sm:text-base text-zinc-400 max-w-2xl">
              Every listing goes through a strict 3-layer authenticity audit
              before a buyer can ever click purchase.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                title: "1. Mandatory Ticket Proof Audit",
                desc: "Sellers must upload original booking receipts and live app screen recordings. No listing receives a Verified badge until our team confirms seat/QR validity.",
              },
              {
                title: "2. Seller Government KYC",
                desc: "Sellers link verified government ID and matching bank/UPI details so bad actors are permanently blocked.",
              },
              {
                title: "3. Escrow Hold Until Entry",
                desc: "Your payment stays locked in TIXORA Escrow until official ticket transfer is confirmed. Sellers only withdraw after successful handover.",
              },
              {
                title: "4. 100% Refund & Dispute Policy",
                desc: "If a pass is cancelled by the organizer or fails gate entry due to seller error, buyers receive an automatic 100% refund within 24 hours.",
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
          VIEW 7: ADMIN DASHBOARD
      ========================================== */}
      {activeTab === "admin" && activeUser.role === "admin" && (
        <main className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#C5FF00]">
                Operations &amp; Moderation
              </span>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight mt-1">
                TIXORA Admin Console
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: "Registered Users", value: usersDb.length },
              {
                label: "Active Listings",
                value: listings.filter(
                  (l) => l.verificationStatus === "VERIFIED"
                ).length,
              },
              {
                label: "Recorded Orders",
                value: usersDb.reduce((sum, u) => sum + u.orders.length, 0),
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

          <div className="rounded-3xl border border-white/10 bg-zinc-950 p-6 space-y-4">
            <h2 className="text-xl font-black text-white">
              Ticket Verification &amp; Fraud Moderation Queue
            </h2>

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
                          {ev?.title} — {item.tier}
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
                        Seller: {item.sellerName} ({item.sellerHandle}) • Proof:{" "}
                        <span className="text-white underline">
                          {item.proofFileName}
                        </span>{" "}
                        • Ask: ₹{item.askingPrice.toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAdminVerify(item.id, "VERIFIED")}
                        className="rounded-xl bg-[#C5FF00] px-4 py-2 text-xs font-black text-black hover:brightness-110"
                      >
                        Approve Proof
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdminVerify(item.id, "REJECTED")}
                        className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      )}

      {/* ==========================================
          CHECKOUT MODAL (ESCROW PROTECTED)
      ========================================== */}
      {checkoutListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl border border-white/15 bg-zinc-950 p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setCheckoutListing(null)}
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
                <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                  Funds are safely held in TIXORA Escrow.{" "}
                  {confirmedOrder.sellerName} has been notified to initiate
                  official ticket transfer to your account.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutListing(null);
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
                    Seller: {checkoutListing.sellerName} (★{" "}
                    {checkoutListing.sellerRating}) •{" "}
                    {checkoutListing.transferMethod}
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
                  const sub = checkoutListing.askingPrice * checkoutQty;
                  const fee = Math.round(sub * 0.08);
                  const gst = Math.round(fee * 0.18);
                  const total = sub + fee + gst;

                  return (
                    <div className="rounded-2xl border border-white/10 bg-black p-4 space-y-2 text-xs">
                      <div className="flex justify-between text-zinc-400">
                        <span>
                          Tickets ({checkoutQty} × ₹
                          {checkoutListing.askingPrice.toLocaleString("en-IN")})
                        </span>
                        <span>₹{sub.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>Buyer Protection &amp; Escrow Fee (8%)</span>
                        <span>₹{fee.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>GST on Platform Fee (18%)</span>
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
                    <CreditCard className="h-4 w-4" /> Credit / Debit Card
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

      {/* ==========================================
          FRAUD REPORT MODAL
      ========================================== */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <form
            onSubmit={handleReportSubmit}
            className="relative w-full max-w-md rounded-3xl border border-white/15 bg-zinc-950 p-6 space-y-4"
          >
            <button
              type="button"
              onClick={() => setReportTarget(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-lg font-black text-white">
              Report Suspicious Listing
            </h3>
            <p className="text-xs text-zinc-400">
              Flagging {reportTarget.tier} by {reportTarget.sellerName} for
              Trust &amp; Safety audit.
            </p>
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
              Submit Fraud Report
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
            {activeUser.role === "admin" && (
              <button
                type="button"
                onClick={() => setActiveTab("admin")}
                className="hover:text-[#C5FF00]"
              >
                Verification Audit
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}