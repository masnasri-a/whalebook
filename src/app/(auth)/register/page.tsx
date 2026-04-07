"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, UserRound } from "lucide-react";
import { WhaleReading } from "@/components/illustrations/whale-reading";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Registration failed");
      setLoading(false);
      return;
    }

    router.push("/login");
  }

  return (
    <div
      className="flex min-h-screen flex-col px-8"
      style={{
        background:
          "linear-gradient(160deg, #4A9DB5 0%, #2A5C8F 40%, #1A3E6F 100%)",
      }}
    >
      {/* Decorative bubbles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[10%] top-[10%] h-4 w-4 rounded-full bg-white/10" />
        <div className="absolute left-[22%] top-[20%] h-2.5 w-2.5 rounded-full bg-white/15" />
        <div className="absolute right-[14%] top-[16%] h-3 w-3 rounded-full bg-white/10" />
        <div className="absolute right-[30%] top-[6%] h-2 w-2 rounded-full bg-white/20" />
        <div className="absolute left-[50%] top-[28%] h-2 w-2 rounded-full bg-white/10" />
      </div>

      {/* Whale illustration */}
      <div className="relative flex items-center justify-center pb-2 pt-14">
        <WhaleReading className="w-full max-w-[180px]" />
      </div>

      {/* Title */}
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold leading-tight text-white">
          <span className="font-light italic opacity-90">Create </span>
          <br />
          ACCOUNT
        </h1>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-500/20 px-4 py-2.5 text-center text-sm text-white">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Name input */}
        <div className="relative">
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded-2xl bg-white/15 py-4 pl-5 pr-12 text-sm text-white placeholder:text-white/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-white/30"
          />
          <UserRound className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/70" />
        </div>

        {/* Email input */}
        <div className="relative">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-2xl bg-white/15 py-4 pl-5 pr-12 text-sm text-white placeholder:text-white/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-white/30"
          />
          <Mail className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/70" />
        </div>

        {/* Password input */}
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password (min 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
            className="w-full rounded-2xl bg-white/15 py-4 pl-5 pr-12 text-sm text-white placeholder:text-white/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-white/30"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70"
          >
            {showPassword ? (
              <Eye className="h-5 w-5" />
            ) : (
              <Lock className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Register button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl py-4 text-sm font-extrabold text-white shadow-lg transition-opacity disabled:opacity-70"
          style={{
            background: "linear-gradient(135deg, #F5A623, #E8A832)",
          }}
        >
          {loading ? "Creating..." : "Create Account"}
        </button>
      </form>

      <div className="mt-auto pb-10 pt-8 text-center text-sm text-white/70">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-white">
          Sign In
        </Link>
      </div>
    </div>
  );
}
