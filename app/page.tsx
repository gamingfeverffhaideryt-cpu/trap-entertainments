"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Terminal,
  Sparkles,
  Code2,
  Bot,
  Globe,
  Copy,
  Check,
  ArrowUpRight,
  Gamepad2,
  Zap,
  Music,
  Send,
  RefreshCw,
} from "lucide-react";

// ==========================================
// 1. CUSTOMIZE YOUR DETAILS HERE
// ==========================================
const PROFILE_DATA = {
  name: "YOUR NAME", // <-- Put your name or handle here
  tagline: "I build websites, Python bots & random internet experiments.",
  location: "Bangalore, India",
  status: "Probably debugging something at 2 AM",
  instagram: "https://instagram.com/yourusername", // <-- Update link
  github: "https://github.com/yourusername", // <-- Update link
  discord: "yourusername", // <-- Your Discord tag for one-click copy
  email: "you@example.com", // <-- Your email for one-click copy
};

const PROJECTS = [
  {
    title: "Insta Monitor Bot",
    tag: "Python • Discord.py",
    desc: "Automated Discord bot built in Python that tracks Instagram account activity and pushes real-time alerts.",
    icon: <Bot className="h-5 w-5 text-emerald-400" />,
    accent: "from-emerald-500/20 to-teal-500/5 border-emerald-500/30",
    link: "#",
  },
  {
    title: "Nightlife & Event Engines",
    tag: "Next.js • Tailwind • Vercel",
    desc: "High-contrast, zero-lag event landing pages with custom cursors, scroll reveals, and dynamic guestlist flows.",
    icon: <Globe className="h-5 w-5 text-amber-400" />,
    accent: "from-amber-500/20 to-orange-500/5 border-amber-500/30",
    link: "#",
  },
  {
    title: "Media & Stream Pipelines",
    tag: "Automation • Video Workflows",
    desc: "Custom scripts and fast workflows for clipping long-form streams and grabbing high-res media assets.",
    icon: <Zap className="h-5 w-5 text-purple-400" />,
    accent: "from-purple-500/20 to-pink-500/5 border-purple-500/30",
    link: "#",
  },
];

const STACK = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Python",
  "Discord.py",
  "Git & GitHub",
  "Vercel",
];

// ==========================================
// 2. MAIN COMPONENT
// ==========================================
export default function PersonalPlayground() {
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const [partyMode, setPartyMode] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  // Interactive Terminal State
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalHistory, setTerminalHistory] = useState<
    { type: "cmd" | "out"; text: string }[]
  >([
    { type: "out", text: "Welcome to my corner of the internet." },
    {
      type: "out",
      text: "Type 'help' to see available commands (or just scroll down).",
    },
  ]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Custom Cursor Refs (Kept smooth & zero-lag)
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX - 4}px, ${mouseY - 4}px, 0)`;
      }
    };

    const renderLoop = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX - 16}px, ${ringY - 16}px, 0)`;
      }
      requestAnimationFrame(renderLoop);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    const animId = requestAnimationFrame(renderLoop);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animId);
    };
  }, []);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalHistory]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedItem(label);
    setTimeout(() => setCopiedItem(null), 2000);
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = terminalInput.trim();
    if (!raw) return;

    const cmd = raw.toLowerCase();
    const newLogs: { type: "cmd" | "out"; text: string }[] = [
      ...terminalHistory,
      { type: "cmd", text: `> ${raw}` },
    ];

    if (cmd === "help") {
      newLogs.push({
        type: "out",
        text: "Commands: whoami | stack | vibe | status | clear",
      });
    } else if (cmd === "whoami") {
      newLogs.push({
        type: "out",
        text: `${PROFILE_DATA.name} — Builder based in ${PROFILE_DATA.location}.`,
      });
    } else if (cmd === "stack") {
      newLogs.push({
        type: "out",
        text: `Daily drivers: ${STACK.join(", ")}`,
      });
    } else if (cmd === "status") {
      newLogs.push({
        type: "out",
        text: `Current status: ${PROFILE_DATA.status}`,
      });
    } else if (cmd === "vibe") {
      setPartyMode((prev) => !prev);
      newLogs.push({
        type: "out",
        text: !partyMode
          ? "Hyper-vibe mode ACTIVATED."
          : "Back to stealth dark mode.",
      });
    } else if (cmd === "clear") {
      setTerminalHistory([]);
      setTerminalInput("");
      return;
    } else {
      newLogs.push({
        type: "out",
        text: `Command not found: '${raw}'. Try typing 'help'.`,
      });
    }

    setTerminalHistory(newLogs);
    setTerminalInput("");
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-700 font-sans selection:bg-emerald-400 selection:text-black md:cursor-none ${
        partyMode
          ? "bg-gradient-to-br from-neutral-950 via-purple-950/30 to-emerald-950/30 text-white"
          : "bg-neutral-950 text-neutral-100"
      }`}
    >
      {/* Hide default cursor on desktop */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
          @media (min-width: 768px) {
            a, button, input { cursor: none !important; }
          }
        `,
        }}
      />

      {/* Custom Cursor */}
      <div
        ref={dotRef}
        className={`hidden md:block fixed top-0 left-0 w-2 h-2 rounded-full pointer-events-none z-50 ${
          partyMode ? "bg-fuchsia-400" : "bg-emerald-400"
        }`}
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      />
      <div
        ref={ringRef}
        className={`hidden md:block fixed top-0 left-0 w-8 h-8 rounded-full border pointer-events-none z-50 transition-colors duration-300 ${
          partyMode ? "border-fuchsia-400/50" : "border-emerald-400/40"
        }`}
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      />

      {/* Top Floating Nav */}
      <nav className="sticky top-0 z-40 backdrop-blur-md bg-neutral-950/70 border-b border-neutral-800/80">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-mono text-sm font-bold tracking-tight">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>~/personal-space</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPartyMode(!partyMode)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all active:scale-95 ${
                partyMode
                  ? "bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-300 shadow-[0_0_20px_rgba(232,121,249,0.3)]"
                  : "bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-emerald-400/50"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {partyMode ? "Vibe: ON" : "Switch Vibe"}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Container */}
      <main className="max-w-5xl mx-auto px-6 py-14 space-y-20">
        {/* HERO + INTERACTIVE TERMINAL */}
        <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-mono text-neutral-300">
              <span className="text-emerald-400">●</span> {PROFILE_DATA.location}
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.08]">
              Yo, I&apos;m{" "}
              <span
                className={`text-transparent bg-clip-text bg-gradient-to-r ${
                  partyMode
                    ? "from-fuchsia-400 via-purple-400 to-cyan-400"
                    : "from-emerald-400 via-teal-300 to-cyan-400"
                }`}
              >
                {PROFILE_DATA.name}
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg text-neutral-400 max-w-xl leading-relaxed">
              {PROFILE_DATA.tagline} Currently:{" "}
              <span className="text-neutral-200 font-medium">
                {PROFILE_DATA.status}
              </span>
              .
            </p>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleCopy(PROFILE_DATA.discord, "discord")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-sm font-semibold transition-all active:scale-95"
              >
                {copiedItem === "discord" ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span className="text-emerald-400">Copied Discord!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-neutral-400" />
                    <span>Discord: {PROFILE_DATA.discord}</span>
                  </>
                )}
              </button>

              <a
                href={PROFILE_DATA.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-400 text-black font-bold text-sm hover:brightness-110 transition-all active:scale-95"
              >
                <span>Instagram</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Interactive Mini Terminal */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 shadow-2xl overflow-hidden backdrop-blur">
              {/* Terminal Top Bar */}
              <div className="flex items-center justify-between px-4 py-3 bg-neutral-900 border-b border-neutral-800">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-red-500/80" />
                  <span className="h-3 w-3 rounded-full bg-amber-500/80" />
                  <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                </div>
                <span className="text-[11px] font-mono text-neutral-500 flex items-center gap-1">
                  <Terminal className="h-3 w-3" /> bash — interactive
                </span>
              </div>

              {/* Terminal Output */}
              <div className="p-4 h-56 overflow-y-auto font-mono text-xs space-y-2 text-neutral-300">
                {terminalHistory.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.type === "cmd"
                        ? "text-emerald-400 font-bold"
                        : "text-neutral-300"
                    }
                  >
                    {line.text}
                  </div>
                ))}
                <div ref={terminalEndRef} />
              </div>

              {/* Terminal Input */}
              <form
                onSubmit={handleTerminalSubmit}
                className="flex items-center border-t border-neutral-800 bg-neutral-950/60 px-3 py-2.5"
              >
                <span className="text-emerald-400 font-mono text-xs mr-2">
                  $
                </span>
                <input
                  type="text"
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  placeholder="Type 'help' or 'vibe'..."
                  className="w-full bg-transparent text-xs font-mono text-white outline-none placeholder:text-neutral-600"
                />
                <button
                  type="submit"
                  className="text-neutral-500 hover:text-emerald-400 transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* PROJECTS BENTO GRID */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-emerald-400">
                // Stuff I&apos;ve Built
              </p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                Projects & Side Quests
              </h2>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {PROJECTS.map((project) => (
              <div
                key={project.title}
                className={`group relative rounded-3xl border bg-gradient-to-b ${project.accent} p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-2xl bg-neutral-950/80 border border-neutral-800">
                      {project.icon}
                    </div>
                    <span className="text-[11px] font-mono text-neutral-400 bg-neutral-950/70 px-2.5 py-1 rounded-full border border-neutral-800">
                      {project.tag}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {project.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-neutral-400 leading-relaxed">
                    {project.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-800/60 flex items-center justify-between text-xs font-mono text-neutral-400">
                  <span>Status: Shipped</span>
                  <Code2 className="h-4 w-4 text-neutral-500 group-hover:text-white transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FUN INTERACTIVE WIDGET + TECH STACK */}
        <section className="grid gap-6 md:grid-cols-12">
          {/* Tech Stack Card */}
          <div className="md:col-span-7 rounded-3xl border border-neutral-800 bg-neutral-900/40 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-emerald-400">
                // Toolkit
              </p>
              <h3 className="text-2xl font-bold mt-1">Tools I Mess With</h3>
              <p className="text-sm text-neutral-400 mt-1">
                Everything I use to build, break, and deploy things fast.
              </p>

              <div className="flex flex-wrap gap-2.5 mt-6">
                {STACK.map((tech) => (
                  <span
                    key={tech}
                    className="px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs font-mono text-neutral-200 hover:border-emerald-400/50 hover:text-emerald-300 transition-colors"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Useless / Fun Clicker Card */}
          <div className="md:col-span-5 rounded-3xl border border-neutral-800 bg-neutral-900/40 p-6 sm:p-8 flex flex-col items-center justify-center text-center">
            <Gamepad2 className="h-8 w-8 text-emerald-400 mb-3" />
            <h3 className="text-lg font-bold">Dopamine Button</h3>
            <p className="text-xs text-neutral-400 mt-1 mb-5">
              Does literally nothing except increment a counter.
            </p>

            <button
              type="button"
              onClick={() => setClickCount((c) => c + 1)}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-black font-black text-sm tracking-wide hover:scale-105 active:scale-95 transition-transform shadow-lg"
            >
              Clicked {clickCount} {clickCount === 1 ? "time" : "times"}
            </button>

            {clickCount > 0 && (
              <button
                type="button"
                onClick={() => setClickCount(0)}
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-mono text-neutral-500 hover:text-neutral-300"
              >
                <RefreshCw className="h-3 w-3" /> reset
              </button>
            )}
          </div>
        </section>

        {/* FOOTER / CONTACT */}
        <footer className="pt-8 border-t border-neutral-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500 font-mono">
          <div>
            Built from scratch • Hosted on Vercel
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleCopy(PROFILE_DATA.email, "email")}
              className="hover:text-emerald-400 transition-colors"
            >
              {copiedItem === "email" ? "Email Copied!" : PROFILE_DATA.email}
            </button>
            <span>•</span>
            <a
              href={PROFILE_DATA.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-400 transition-colors"
            >
              GitHub
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}