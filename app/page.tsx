"use client";

import React, { useEffect, useMemo, useState } from "react";

type TabKey = "home" | "explore" | "details" | "account" | "trust";
type AccountSubTab = "purchases" | "watchlist" | "notifications";

interface VenueSection {
  id: string;
  name: string;
  shortLabel: string;
  price: number;
  priceLabel: string;
  perks: string;
  availableCount: number;
  accent: "fanpit" | "vip" | "ga";
}

interface TixoraEvent {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  date: string;
  time: string;
  venue: string;
  city: string;
  priceFrom: number;
  image: string;
  featured?: boolean;
  tags: string[];
  description: string;
  sections: VenueSection[];
}

interface TicketOrder {
  id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  venue: string;
  sectionName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  purchasedAt: string;
  transferStatus: "Ready for Direct Transfer" | "Transferred";
}

interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const STORAGE_KEYS = {
  events: "tixora_owner_events_v3",
  orders: "tixora_owner_orders_v2",
  watchlist: "tixora_watchlist_v2",
  notifications: "tixora_notifications_v2",
};

const INITIAL_EVENTS: TixoraEvent[] = [
  {
    id: "chainsmokers-bangalore-2026",
    title: "CHAINSMOKERS BANGALORE",
    subtitle: "Sunburn Arena ft. The Chainsmokers · India Tour",
    category: "Concerts",
    date: "20-12-2026",
    time: "4:00 PM - 10:00 PM IST",
    venue: "NICE Grounds, Madavara",
    city: "Bengaluru, Karnataka 560073",
    priceFrom: 4000,
    image: "/image1.png",
    featured: true,
    tags: ["Live Show", "EDM", "Trending"],
    description:
      "Sunburn Arena brings The Chainsmokers to NICE Grounds, Madavara, Bengaluru for an explosive outdoor arena show. Experience massive festival-grade production, immersive visuals, and live anthems including Closer, Don't Let Me Down, Roses, and Something Just Like This. Gates open early—arrive ahead of 4:00 PM IST for smooth entry.",
    sections: [
      {
        id: "section-fanpit",
        name: "FANPIT",
        shortLabel: "Front of Stage",
        price: 10000,
        priceLabel: "₹10,000 / ticket (excl. taxes)",
        perks:
          "Closest standing zone directly in front of the main stage · Dedicated fast-track entry lanes · Best view of live production",
        availableCount: 14,
        accent: "fanpit",
      },
      {
        id: "section-vip",
        name: "VIP",
        shortLabel: "Elevated Mid-Venue",
        price: 6000,
        priceLabel: "Starts at ₹6,000 (excl. taxes)",
        perks:
          "Elevated viewing zone with clear sightlines · Dedicated VIP entry · Quicker access to bars and hospitality zones",
        availableCount: 28,
        accent: "vip",
      },
      {
        id: "section-ga",
        name: "GA (General Admission)",
        shortLabel: "Main Standing Arena",
        price: 4000,
        priceLabel: "₹4,000 / ticket (excl. taxes)",
        perks:
          "Full access to the main outdoor arena floor · Complete festival sound and visual experience",
        availableCount: 62,
        accent: "ga",
      },
    ],
  },
];

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-1",
    title: "CHAINSMOKERS BANGALORE is tomorrow",
    message:
      "Event starts at 4:00 PM IST at NICE Grounds, Madavara. Verified direct transfers are open.",
    time: "Just now",
    read: false,
  },
  {
    id: "notif-2",
    title: "Welcome to TIXORA",
    message:
      "Every ticket purchase is backed by our Buyer Guarantee with direct transfer support.",
    time: "Today",
    read: true,
  },
];

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function BrandMark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dims =
    size === "sm"
      ? "h-8 w-8"
      : size === "lg"
      ? "h-24 w-24 sm:h-28 sm:w-28"
      : "h-10 w-10";

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/25 bg-gradient-to-br from-zinc-700/40 via-zinc-900/80 to-black shadow-[0_10px_30px_rgba(255,255,255,0.12)] ${dims}`}
    >
      <img
        src="/img-2336.png"
        alt="TIXORA 3D chrome mark"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        className="h-full w-full object-contain p-1 drop-shadow-[0_6px_16px_rgba(255,255,255,0.3)]"
      />
    </div>
  );
}

export default function TixoraPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [accountTab, setAccountTab] = useState<AccountSubTab>("purchases");
  const [events, setEvents] = useState<TixoraEvent[]>(INITIAL_EVENTS);
  const [selectedEventId, setSelectedEventId] = useState<string>(
    INITIAL_EVENTS[0].id
  );
  const [orders, setOrders] = useState<TicketOrder[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [activeZoneHighlight, setActiveZoneHighlight] = useState<string | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({
    "section-fanpit": 1,
    "section-vip": 1,
    "section-ga": 1,
  });

  // Load persisted client state
  useEffect(() => {
    try {
      const savedEvents = localStorage.getItem(STORAGE_KEYS.events);
      if (savedEvents) {
        const parsed = JSON.parse(savedEvents);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setEvents(parsed);
        }
      } else {
        localStorage.setItem(
          STORAGE_KEYS.events,
          JSON.stringify(INITIAL_EVENTS)
        );
      }

      const savedOrders = localStorage.getItem(STORAGE_KEYS.orders);
      if (savedOrders) setOrders(JSON.parse(savedOrders));

      const savedWatchlist = localStorage.getItem(STORAGE_KEYS.watchlist);
      if (savedWatchlist) setWatchlist(JSON.parse(savedWatchlist));

      const savedNotifs = localStorage.getItem(STORAGE_KEYS.notifications);
      if (savedNotifs) setNotifications(JSON.parse(savedNotifs));
    } catch {
      // ignore storage errors
    }
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) ?? events[0],
    [events, selectedEventId]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.subtitle.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [events, searchQuery]);

  const openEventDetails = (eventId: string) => {
    setSelectedEventId(eventId);
    setActiveTab("details");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleWatchlist = (eventId: string) => {
    setWatchlist((prev) => {
      const exists = prev.includes(eventId);
      const next = exists
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId];
      localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(next));
      showToast(exists ? "Removed from watchlist" : "Saved to watchlist");
      return next;
    });
  };

  const scrollToSection = (sectionId: string) => {
    setActiveZoneHighlight(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    setTimeout(() => {
      setActiveZoneHighlight((curr) => (curr === sectionId ? null : curr));
    }, 1800);
  };

  const handleBookSection = (event: TixoraEvent, section: VenueSection) => {
    const qty = quantities[section.id] || 1;
    const newOrder: TicketOrder = {
      id: `TXR-${Date.now().toString().slice(-6)}`,
      eventId: event.id,
      eventTitle: event.title,
      eventDate: `${event.date} · ${event.time}`,
      venue: `${event.venue}, ${event.city}`,
      sectionName: section.name,
      quantity: qty,
      unitPrice: section.price,
      totalPrice: section.price * qty,
      purchasedAt: new Date().toLocaleString("en-IN"),
      transferStatus: "Ready for Direct Transfer",
    };

    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(nextOrders));

    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: `Order Confirmed · ${section.name}`,
      message: `${qty} × ${section.name} for ${event.title} (${formatINR(
        newOrder.totalPrice
      )} + taxes). Check Account → Purchases.`,
      time: "Just now",
      read: false,
    };
    const nextNotifs = [newNotif, ...notifications];
    setNotifications(nextNotifs);
    localStorage.setItem(
      STORAGE_KEYS.notifications,
      JSON.stringify(nextNotifs)
    );

    showToast(
      `Reserved ${qty} × ${section.name} (${formatINR(
        newOrder.totalPrice
      )} excl. taxes)`
    );
  };

  const markAllRead = () => {
    const next = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(next);
    localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(next));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-[#07080b] text-zinc-100 selection:bg-sky-300/30 selection:text-white">
      <style jsx global>{`
        .chrome-text {
          background: linear-gradient(
            135deg,
            #ffffff 0%,
            #dbeafe 28%,
            #9ca3af 55%,
            #f8fafc 80%,
            #94a3b8 100%
          );
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .chrome-pill {
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.96) 0%,
            rgba(219, 234, 254, 0.92) 45%,
            rgba(180, 190, 204, 0.94) 100%
          );
          color: #090b10;
          box-shadow: 0 8px 28px rgba(186, 230, 253, 0.22),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
        }
        .silver-card {
          background: linear-gradient(
            160deg,
            rgba(255, 255, 255, 0.09) 0%,
            rgba(148, 163, 184, 0.05) 45%,
            rgba(15, 23, 42, 0.65) 100%
          );
          border: 1px solid rgba(255, 255, 255, 0.16);
          backdrop-filter: blur(22px);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5),
            inset 0 1px 0 rgba(255, 255, 255, 0.16);
        }
      `}</style>

      {/* Ambient Chrome Backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-sky-300/10 blur-[120px]" />
        <div className="absolute right-0 top-1/4 h-[28rem] w-[28rem] rounded-full bg-zinc-300/10 blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-slate-400/10 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07080b]/80 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className="flex items-center gap-3 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02]"
          >
            <BrandMark size="sm" />
            <div className="text-left">
              <div className="chrome-text text-lg font-black tracking-[0.18em]">
                TIXORA
              </div>
              <div className="text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                Verified Live Access
              </div>
            </div>
          </button>

          <nav className="flex items-center gap-1 rounded-full border border-white/15 bg-white/5 p-1 backdrop-blur-xl sm:gap-1.5">
            {(
              [
                { id: "home", label: "Home" },
                { id: "explore", label: "Explore" },
                { id: "trust", label: "Trust & Safety" },
                {
                  id: "account",
                  label: unreadCount > 0 ? `Account (${unreadCount})` : "Account",
                },
              ] as { id: TabKey; label: string }[]
            ).map((item) => {
              const active =
                activeTab === item.id ||
                (activeTab === "details" && item.id === "explore");
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-4 ${
                    active
                      ? "chrome-pill"
                      : "text-zinc-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
        {/* HOME TAB */}
        {activeTab === "home" && (
          <div className="space-y-14">
            {/* Hero */}
            <section className="silver-card relative overflow-hidden rounded-[2.2rem] p-8 sm:p-12">
              <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
                <div className="max-w-2xl space-y-5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/30 bg-sky-200/10 px-3.5 py-1 text-xs font-semibold text-sky-100">
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
                    Direct Verified Ticket Transfers · Bengaluru
                  </div>
                  <h1 className="chrome-text text-4xl font-black tracking-tight sm:text-6xl">
                    Live nights, forged in liquid chrome.
                  </h1>
                  <p className="max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                    Browse curated concerts and festival arenas with transparent
                    section pricing, interactive venue layouts, and instant
                    direct transfer protection.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => openEventDetails(events[0].id)}
                      className="chrome-pill rounded-full px-6 py-3 text-sm font-bold transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
                    >
                      View Chainsmokers Bangalore →
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("explore")}
                      className="rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/50 hover:bg-white/10"
                    >
                      Explore Events
                    </button>
                  </div>
                </div>
                <div className="hidden md:flex md:flex-col md:items-center md:gap-3">
                  <BrandMark size="lg" />
                  <span className="text-[11px] font-semibold tracking-[0.28em] text-zinc-400 uppercase">
                    TIXORA
                  </span>
                </div>
              </div>
            </section>

            {/* Featured Event Card */}
            <section className="space-y-5">
              <div className="flex items-end justify-between">
                <div>
                  <h2 className="chrome-text text-2xl font-extrabold tracking-tight sm:text-3xl">
                    Featured Drop
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                    Tap the event card to view venue details & interactive stage
                    layout.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("explore")}
                  className="text-xs font-semibold text-sky-200 hover:text-white"
                >
                  See all →
                </button>
              </div>

              <div className="grid gap-6 md:grid-cols-1">
                {events.map((event) => {
                  const saved = watchlist.includes(event.id);
                  return (
                    <div
                      key={event.id}
                      onClick={() => openEventDetails(event.id)}
                      className="group relative h-[22rem] cursor-pointer overflow-hidden rounded-[2rem] border border-white/20 shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.01] hover:border-white/45 sm:h-[26rem]"
                    >
                      {/* Background image (/image1.png) */}
                      <img
                        src={event.image}
                        alt={event.title}
                        onError={(e) => {
                          e.currentTarget.style.opacity = "0";
                        }}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      />
                      {/* Chrome dark scrim for sharp text readability */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/15" />

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWatchlist(event.id);
                        }}
                        className="absolute right-5 top-5 rounded-full border border-white/25 bg-black/50 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                      >
                        {saved ? "★ Saved" : "☆ Save"}
                      </button>

                      <div className="relative flex h-full flex-col justify-end p-7 sm:p-10">
                        <div className="mb-3 flex flex-wrap gap-2">
                          {event.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-white/25 bg-white/10 px-3 py-0.5 text-[11px] font-semibold text-zinc-100 backdrop-blur-md"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <h3 className="chrome-text text-3xl font-black tracking-tight sm:text-5xl">
                          {event.title}
                        </h3>
                        <p className="mt-2 text-sm font-semibold text-zinc-100 sm:text-base">
                          {event.date} · Starts at 4:00 PM
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-300 sm:text-sm">
                          {event.venue}, Bengaluru · Starting from{" "}
                          {formatINR(event.priceFrom)} (excl. taxes)
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* EXPLORE TAB */}
        {activeTab === "explore" && (
          <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h1 className="chrome-text text-3xl font-black tracking-tight">
                  Explore Events
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Live shows & arena nights available for verified purchase.
                </p>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search artist, city, or venue..."
                className="w-full rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm text-white placeholder-zinc-400 backdrop-blur-xl outline-none transition focus:border-sky-300/60 sm:w-72"
              />
            </div>

            {filteredEvents.length === 0 ? (
              <div className="silver-card rounded-3xl p-10 text-center text-sm text-zinc-400">
                No events matched &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {filteredEvents.map((event) => (
                  <div
                    key={event.id}
                    onClick={() => openEventDetails(event.id)}
                    className="group relative h-80 cursor-pointer overflow-hidden rounded-3xl border border-white/20 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] hover:border-white/45"
                  >
                    <img
                      src={event.image}
                      alt={event.title}
                      onError={(e) => {
                        e.currentTarget.style.opacity = "0";
                      }}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/10" />
                    <div className="relative flex h-full flex-col justify-end p-6">
                      <h3 className="chrome-text text-2xl font-black tracking-tight">
                        {event.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-zinc-100">
                        {event.date} · Starts at 4:00 PM
                      </p>
                      <div className="mt-3 flex items-center justify-between text-xs text-zinc-300">
                        <span>{event.venue}</span>
                        <span className="chrome-pill rounded-full px-3 py-1 font-bold">
                          From {formatINR(event.priceFrom)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* EVENT DETAILS TAB */}
        {activeTab === "details" && selectedEvent && (
          <div className="space-y-10">
            <button
              type="button"
              onClick={() => setActiveTab("explore")}
              className="rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
            >
              ← Back to Events
            </button>

            {/* Event Banner */}
            <div className="relative overflow-hidden rounded-[2.2rem] border border-white/20 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
              <div className="relative h-72 sm:h-96">
                <img
                  src={selectedEvent.image}
                  alt={selectedEvent.title}
                  onError={(e) => {
                    e.currentTarget.style.opacity = "0";
                  }}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07080b] via-black/55 to-black/15" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-sky-200/40 bg-sky-300/15 px-3 py-0.5 text-[11px] font-semibold text-sky-100">
                      {selectedEvent.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleWatchlist(selectedEvent.id)}
                      className="rounded-full border border-white/25 bg-black/50 px-3 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md hover:bg-white/20"
                    >
                      {watchlist.includes(selectedEvent.id)
                        ? "★ Saved in Watchlist"
                        : "☆ Save to Watchlist"}
                    </button>
                  </div>
                  <h1 className="chrome-text text-3xl font-black tracking-tight sm:text-5xl">
                    {selectedEvent.title}
                  </h1>
                  <p className="mt-1.5 text-sm font-semibold text-zinc-200 sm:text-base">
                    {selectedEvent.subtitle}
                  </p>
                </div>
              </div>

              {/* Event Metadata & Info */}
              <div className="grid gap-6 bg-[#0b0d13]/95 p-6 sm:grid-cols-3 sm:p-8">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                    Date & Time
                  </div>
                  <div className="mt-1 text-base font-bold text-white">
                    {selectedEvent.date}
                  </div>
                  <div className="text-xs text-zinc-300">
                    {selectedEvent.time}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                    Venue
                  </div>
                  <div className="mt-1 text-base font-bold text-white">
                    {selectedEvent.venue}
                  </div>
                  <div className="text-xs text-zinc-300">
                    {selectedEvent.city}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                    Ticket Prices
                  </div>
                  <div className="mt-1 text-base font-bold text-white">
                    From {formatINR(selectedEvent.priceFrom)}
                  </div>
                  <div className="text-xs text-zinc-300">
                    All prices listed excluding taxes
                  </div>
                </div>
              </div>
              <div className="border-t border-white/10 bg-[#0b0d13]/95 px-6 pb-8 pt-4 sm:px-8">
                <h2 className="text-sm font-bold tracking-wider text-zinc-300 uppercase">
                  About the Event
                </h2>
                <p className="mt-2 max-w-4xl text-sm leading-relaxed text-zinc-300">
                  {selectedEvent.description}
                </p>
              </div>
            </div>

            {/* Interactive Clickable Venue Layout Diagram */}
            <section className="silver-card rounded-[2rem] p-6 sm:p-8">
              <div className="mb-6 text-center">
                <h2 className="chrome-text text-2xl font-black tracking-tight sm:text-3xl">
                  Venue Layout — NICE Grounds
                </h2>
                <p className="mt-1.5 text-xs text-zinc-300 sm:text-sm">
                  Click any zone below (FANPIT, VIP, or GA) to jump straight to
                  that section. Indicative diagram, not to scale.
                </p>
              </div>

              <div className="mx-auto max-w-2xl rounded-3xl border border-white/20 bg-black/50 p-5 sm:p-7">
                {/* Main Stage */}
                <div className="mb-5 rounded-2xl border border-white/50 bg-gradient-to-r from-zinc-300 via-white to-zinc-300 py-4 text-center shadow-[0_0_32px_rgba(255,255,255,0.25)]">
                  <div className="text-sm font-black tracking-[0.28em] text-black sm:text-base">
                    MAIN STAGE
                  </div>
                  <div className="text-[10px] font-semibold tracking-widest text-zinc-700 uppercase">
                    Live DJ & Visual Production
                  </div>
                </div>

                {/* Clickable Zones */}
                <div className="space-y-3.5">
                  <button
                    type="button"
                    onClick={() => scrollToSection("section-fanpit")}
                    className="group w-full rounded-2xl border border-sky-300/60 bg-gradient-to-r from-sky-500/25 via-indigo-400/25 to-sky-500/25 px-4 py-6 text-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.015] hover:border-sky-200 hover:bg-sky-500/35"
                  >
                    <div className="text-lg font-black tracking-wider text-white">
                      FANPIT
                    </div>
                    <div className="mt-1 text-xs font-medium text-sky-100">
                      ₹10,000 / ticket (excl. taxes) · Click to scroll down ↓
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection("section-vip")}
                    className="group w-full rounded-2xl border border-white/35 bg-gradient-to-r from-zinc-400/20 via-white/15 to-zinc-400/20 px-4 py-7 text-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.015] hover:border-white/70 hover:bg-white/25"
                  >
                    <div className="text-lg font-black tracking-wider text-white">
                      VIP
                    </div>
                    <div className="mt-1 text-xs font-medium text-zinc-200">
                      Starts at ₹6,000 (excl. taxes) · Click to scroll down ↓
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection("section-ga")}
                    className="group w-full rounded-2xl border border-zinc-500/45 bg-zinc-900/75 px-4 py-10 text-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.015] hover:border-zinc-300/75 hover:bg-zinc-800/85"
                  >
                    <div className="text-lg font-black tracking-wider text-zinc-100">
                      GA (General Admission)
                    </div>
                    <div className="mt-1 text-xs font-medium text-zinc-300">
                      ₹4,000 / ticket (excl. taxes) · Click to scroll down ↓
                    </div>
                  </button>
                </div>

                <div className="mt-5 flex items-center justify-between text-[11px] text-zinc-400">
                  <span>← Entry Gate A</span>
                  <span>Sound & FOH Console</span>
                  <span>Entry Gate B →</span>
                </div>
              </div>
            </section>

            {/* Target Ticket Sections */}
            <section className="space-y-5">
              <div>
                <h2 className="chrome-text text-2xl font-black tracking-tight">
                  Select Your Section
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  All prices shown below exclude applicable taxes.
                </p>
              </div>

              <div className="space-y-4">
                {selectedEvent.sections.map((section) => {
                  const qty = quantities[section.id] || 1;
                  const isHighlighted = activeZoneHighlight === section.id;
                  const borderAccent =
                    section.accent === "fanpit"
                      ? "border-sky-300/50"
                      : section.accent === "vip"
                      ? "border-white/30"
                      : "border-zinc-700/80";

                  return (
                    <div
                      key={section.id}
                      id={section.id}
                      className={`scroll-mt-28 rounded-3xl border p-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${borderAccent} ${
                        isHighlighted
                          ? "bg-white/15 ring-2 ring-sky-300/80 shadow-[0_0_40px_rgba(125,211,252,0.25)]"
                          : "bg-zinc-950/90"
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="text-xl font-black text-white">
                              {section.name}
                            </h3>
                            <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                              {section.shortLabel}
                            </span>
                            <span className="text-[11px] text-emerald-300">
                              {section.availableCount} verified passes left
                            </span>
                          </div>
                          <p className="max-w-2xl text-sm text-zinc-300">
                            {section.perks}
                          </p>
                        </div>

                        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center md:flex-col md:items-end lg:flex-row lg:items-center">
                          <div className="text-left md:text-right">
                            <div className="chrome-text text-2xl font-black">
                              {formatINR(section.price)}
                            </div>
                            <div className="text-[11px] text-zinc-400">
                              excl. taxes · per ticket
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={qty}
                              onChange={(e) =>
                                setQuantities((prev) => ({
                                  ...prev,
                                  [section.id]: Number(e.target.value),
                                }))
                              }
                              aria-label={`Quantity for ${section.name}`}
                              className="rounded-full border border-white/20 bg-zinc-900 px-3 py-2 text-xs font-semibold text-white outline-none"
                            >
                              {[1, 2, 3, 4, 5, 6].map((n) => (
                                <option key={n} value={n}>
                                  {n} {n === 1 ? "Ticket" : "Tickets"}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() =>
                                handleBookSection(selectedEvent, section)
                              }
                              className="chrome-pill whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-bold transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
                            >
                              Buy {formatINR(section.price * qty)}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ACCOUNT TAB */}
        {activeTab === "account" && (
          <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h1 className="chrome-text text-3xl font-black tracking-tight">
                  Your Account
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Track your purchases, saved events, and transfer updates.
                </p>
              </div>
              <div className="flex gap-1.5 rounded-full border border-white/15 bg-white/5 p-1">
                {(
                  [
                    { id: "purchases", label: `Purchases (${orders.length})` },
                    {
                      id: "watchlist",
                      label: `Watchlist (${watchlist.length})`,
                    },
                    {
                      id: "notifications",
                      label: `Notifications (${unreadCount})`,
                    },
                  ] as { id: AccountSubTab; label: string }[]
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setAccountTab(sub.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      accountTab === sub.id
                        ? "chrome-pill"
                        : "text-zinc-300 hover:text-white"
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            </div>

            {accountTab === "purchases" && (
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <div className="silver-card rounded-3xl p-10 text-center">
                    <p className="text-sm text-zinc-300">
                      No ticket purchases yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => openEventDetails(events[0].id)}
                      className="chrome-pill mt-4 rounded-full px-5 py-2 text-xs font-bold"
                    >
                      Explore Chainsmokers Bangalore
                    </button>
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.id}
                      className="silver-card flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="text-xs font-semibold text-sky-200">
                          Order {order.id} · {order.transferStatus}
                        </div>
                        <h3 className="mt-1 text-lg font-black text-white">
                          {order.eventTitle} — {order.sectionName}
                        </h3>
                        <p className="text-xs text-zinc-300">
                          {order.eventDate} · {order.venue}
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                          {order.quantity} × {formatINR(order.unitPrice)} ·
                          Purchased {order.purchasedAt}
                        </p>
                      </div>
                      <div className="text-left sm:text-right">
                        <div className="chrome-text text-2xl font-black">
                          {formatINR(order.totalPrice)}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          excl. taxes
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {accountTab === "watchlist" && (
              <div className="grid gap-5 sm:grid-cols-2">
                {watchlist.length === 0 ? (
                  <div className="silver-card col-span-full rounded-3xl p-10 text-center text-sm text-zinc-300">
                    Your watchlist is empty. Tap &ldquo;Save&rdquo; on any event
                    card to keep track of it here.
                  </div>
                ) : (
                  events
                    .filter((e) => watchlist.includes(e.id))
                    .map((event) => (
                      <div
                        key={event.id}
                        onClick={() => openEventDetails(event.id)}
                        className="silver-card cursor-pointer rounded-3xl p-6 transition hover:border-white/40"
                      >
                        <h3 className="chrome-text text-xl font-black">
                          {event.title}
                        </h3>
                        <p className="mt-1 text-xs text-zinc-300">
                          {event.date} · {event.time}
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                          {event.venue}
                        </p>
                      </div>
                    ))
                )}
              </div>
            )}

            {accountTab === "notifications" && (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs font-semibold text-sky-200 hover:text-white"
                  >
                    Mark all as read
                  </button>
                </div>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`silver-card rounded-2xl p-5 ${
                      n.read ? "opacity-75" : "border-sky-300/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h4 className="text-sm font-bold text-white">
                        {n.title}
                      </h4>
                      <span className="text-[11px] text-zinc-400">
                        {n.time}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-300">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TRUST & SAFETY TAB */}
        {activeTab === "trust" && (
          <div className="space-y-8">
            <div>
              <h1 className="chrome-text text-3xl font-black tracking-tight">
                Trust & Safety
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-zinc-400">
                Built around verified buyer protection and direct ticket
                transfers so you walk into the venue stress-free.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="silver-card rounded-3xl p-6">
                <div className="text-xs font-bold tracking-widest text-sky-200 uppercase">
                  01 · Guarantee
                </div>
                <h3 className="mt-2 text-lg font-black text-white">
                  100% Buyer Guarantee
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  Every ticket purchased on TIXORA is covered for valid venue
                  entry or a full refund if there is ever an issue with your
                  pass.
                </p>
              </div>
              <div className="silver-card rounded-3xl p-6">
                <div className="text-xs font-bold tracking-widest text-sky-200 uppercase">
                  02 · Transfer
                </div>
                <h3 className="mt-2 text-lg font-black text-white">
                  Direct Transfer Delivery
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  Tickets are delivered via direct transfer straight to your
                  account ahead of showtime with step-by-step confirmation.
                </p>
              </div>
              <div className="silver-card rounded-3xl p-6">
                <div className="text-xs font-bold tracking-widest text-sky-200 uppercase">
                  03 · Support
                </div>
                <h3 className="mt-2 text-lg font-black text-white">
                  Fast Issue Reporting
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  Spot something suspicious or need help at the gate? Reach out
                  with your Order ID for priority resolution before entry closes.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/50 py-8 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-3">
            <BrandMark size="sm" />
            <div>
              <div className="chrome-text text-sm font-black tracking-[0.2em]">
                TIXORA
              </div>
              <div className="text-[11px] text-zinc-500">
                Verified Live Event Access · Bengaluru
              </div>
            </div>
          </div>
          <div className="text-xs text-zinc-500">
            © 2026 TIXORA · Buyer Guarantee & Direct Transfers
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-sky-200/40 bg-[#0d111a]/95 px-5 py-2.5 text-xs font-semibold text-white shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          {toast}
        </div>
      )}
    </div>
  );
}