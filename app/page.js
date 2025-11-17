"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuth } from "./context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push("/dashboard");
    }
  }, [user, router]);

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundImage: "url('https://i.ibb.co/JRPQzwvq/bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      {/* --- NAVBAR --- */}
      <nav
        className="sticky top-0 z-50 border-b backdrop-blur-md"
        style={{
          backgroundColor: "transparent", // From --color-bg-primary
          borderColor: "var(--color-border)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <span
                className="font-semibold text-lg tracking-tight"
                style={{ color: "var(--color-text-primary)" }}
              >
                TransferHub
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <div className="relative py-2 sm:py-3 lg:py-24">
        <div className="flex justify-center items-center">
          {/* Left */}
          <div className="ml-4">
            <h1
              className="hero-heading"
              style={{ color: "var(--color-text-primary)" }}
            >
              Effortless <br />
              Student Transfers <br />
              Between{" "}
              <span className="hero-highlight">
                <span
                  className="hero-highlight__label text-transparent bg-clip-text"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, var(--color-accent-purple), var(--color-accent-orange))",
                  }}
                >
                  Universities
                </span>
                <svg
                  className="hero-highlight__curve"
                  viewBox="0 0 120 24"
                  preserveAspectRatio="none"
                >
                  <path d="M4 18c28-14 60-14 92 0" />
                </svg>
              </span>
            </h1>
          </div>
        </div>
      </div>

      {/* --- PORTAL SELECTION --- */}
      <div
        id="portals"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-20"
      >
        <h2
          className="hero-subheading text-center animate-fade-in"
          style={{
            color: "var(--color-text-primary)",
          }}
        >
          Choose Your Portal
        </h2>
        <p
          className="text-center mb-16 font-light animate-fade-in"
          style={{
            fontSize: "var(--font-size-lg, 1.125rem)", // Fallback just in case
            color: "var(--color-text-secondary)",
          }}
        >
          Select the appropriate portal to access your dashboard
        </p>

        <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
          {/* Student Portal Card */}
          <Link
            href="/student/login"
            className="animate-fade-in"
            style={{ animationDelay: "200ms" }}
          >
            <div
              className="group cursor-pointer p-8 transition-all duration-300 ease-in-out hover:-translate-y-2 hover:shadow-lg"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                border: "1px solid rgba(255, 255, 255, 0.35)",
                borderRadius: "var(--radius-lg)",
                backdropFilter: "blur(24px)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor =
                  "var(--color-accent-purple)";
                e.currentTarget.style.boxShadow =
                  "0 14px 28px -10px rgba(80, 62, 189, 0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--color-border)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div
                className="w-16 h-16 flex items-center justify-center mb-6"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.3)",
                  borderRadius: "var(--radius-lg)",
                }}
              >
                <svg
                  className="w-8 h-8"
                  style={{ color: "var(--color-accent-purple)" }}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              </div>
              <h3
                className="font-semibold mb-3 text-2xl tracking-tight"
                style={{ color: "var(--color-text-primary)" }}
              >
                Student Portal
              </h3>
              <p
                className="mb-6 leading-relaxed font-medium"
                style={{
                  fontSize: "var(--font-size-sm, 1rem)",
                  color: "var(--color-text-tertiary)",
                }}
              >
                Submit transfer documents, track verification status, and manage
                your credentials across institutions.
              </p>
              <div
                className="mt-8 inline-flex w-full items-center justify-between rounded-lg border border-transparent bg-white px-6 py-3 font-bold uppercase tracking-wide shadow-sm transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md"
                style={{ color: "var(--color-accent-purple)" }}
              >
                <span>Access Student Dashboard</span>
                <svg
                  className="h-5 w-5 transition-transform group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </div>
            </div>
          </Link>

          {/* University Portal Card */}
          <Link
            href="/university/login"
            className="animate-fade-in"
            style={{ animationDelay: "400ms" }}
          >
            <div
              className="group cursor-pointer p-8 transition-all duration-300 ease-in-out hover:-translate-y-2 hover:shadow-lg"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.18)",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                borderRadius: "var(--radius-lg)",
                backdropFilter: "blur(24px)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor =
                  "var(--color-accent-orange)";
                e.currentTarget.style.boxShadow =
                  "0 14px 28px -10px rgba(255, 79, 0, 0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--color-border)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div
                className="w-16 h-16 flex items-center justify-center mb-6"
                style={{
                  backgroundColor: "rgba(255, 79, 0, 0.05)", // No orange-bg, so I made one
                  borderRadius: "var(--radius-lg)",
                }}
              >
                <svg
                  className="w-8 h-8"
                  style={{ color: "var(--color-accent-orange)" }}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              </div>
              <h3
                className="font-bold mb-3 text-2xl tracking-tight"
                style={{ color: "var(--color-text-primary)" }}
              >
                University Portal
              </h3>
              <p
                className="mb-6 font-medium leading-relaxed"
                style={{
                  fontSize: "var(--font-size-sm, 1rem)",
                  color: "var(--color-text-tertiary)",
                }}
              >
                Verify incoming transfer requests, approve documents with
                blockchain security, and manage student credentials.
              </p>
              <div
                className="mt-8 inline-flex w-full items-center justify-between rounded-lg border border-transparent bg-white px-6 py-3 font-bold uppercase tracking-wide shadow-sm transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md"
                style={{ color: "var(--color-accent-orange)" }}
              >
                <span>Access Admin Dashboard</span>
                <svg
                  className="h-5 w-5 transition-transform group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* --- WHY TRANSFERHUB --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2
          className="hero-subheading text-center mb-16 animate-fade-in"
          style={{
            color: "var(--color-text-primary)",
          }}
        >
          Why TransferHub?
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div
            className="p-8 shadow-sm animate-fade-in"
            style={{
              animationDelay: "100ms",
              backgroundColor: "rgba(255, 255, 255, 0.18)",
              border: "1px solid rgba(255, 255, 255, 0.35)",
              borderRadius: "var(--radius-lg)",
              backdropFilter: "blur(14px)",
            }}
          >
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center mb-6"
              style={{ backgroundColor: "var(--color-bg-accent)" }}
            >
              <svg
                className="w-7 h-7"
                style={{ color: "var(--color-accent-purple)" }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <h3
              className="font-semibold mb-3 text-xl tracking-tight"
              style={{ color: "var(--color-text-primary)" }}
            >
              Blockchain Security
            </h3>
            <p
              className="font-light leading-relaxed"
              style={{
                fontSize: "var(--font-size-base, 1rem)",
                color: "var(--color-text-tertiary)",
              }}
            >
              All transfer documents are secured on-chain, ensuring tamper-proof
              verification and permanent record keeping.
            </p>
          </div>
          {/* Feature 2 */}
          <div
            className="p-8 shadow-sm animate-fade-in"
            style={{
              animationDelay: "300ms",
              backgroundColor: "rgba(255, 255, 255, 0.18)",
              border: "1px solid rgba(255, 255, 255, 0.35)",
              borderRadius: "var(--radius-lg)",
              backdropFilter: "blur(14px)",
            }}
          >
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center mb-6"
              style={{ backgroundColor: "var(--color-bg-accent)" }}
            >
              <svg
                className="w-7 h-7"
                style={{ color: "var(--color-accent-purple)" }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <h3
              className="font-semibold mb-3 text-xl tracking-tight"
              style={{ color: "var(--color-text-primary)" }}
            >
              Instant Verification
            </h3>
            <p
              className="font-light leading-relaxed"
              style={{
                fontSize: "var(--font-size-base, 1rem)",
                color: "var(--color-text-tertiary)",
              }}
            >
              Verify credentials instantly across universities without lengthy
              manual processes or paperwork delays.
            </p>
          </div>
          {/* Feature 3 */}
          <div
            className="p-8 shadow-sm animate-fade-in"
            style={{
              animationDelay: "500ms",
              backgroundColor: "rgba(255, 255, 255, 0.18)",
              border: "1px solid rgba(255, 255, 255, 0.35)",
              borderRadius: "var(--radius-lg)",
              backdropFilter: "blur(14px)",
            }}
          >
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center mb-6"
              style={{ backgroundColor: "var(--color-bg-accent)" }}
            >
              <svg
                className="w-7 h-7"
                style={{ color: "var(--color-accent-purple)" }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                />
              </svg>
            </div>
            <h3
              className="font-semibold mb-3 text-xl tracking-tight"
              style={{ color: "var(--color-text-primary)" }}
            >
              Seamless Transfers
            </h3>
            <p
              className="font-light leading-relaxed"
              style={{
                fontSize: "var(--font-size-base, 1rem)",
                color: "var(--color-text-tertiary)",
              }}
            >
              Streamline the entire transfer process with automated document
              verification and credential management.
            </p>
          </div>
        </div>
      </div>

      {/* --- UNIVERSITY REGISTRATION CTA (Simplified) --- */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div
          className="p-10 sm:p-14 text-center border shadow-md animate-fade-in"
          style={{
            backgroundColor: "rgba(255,255,255,0.5)",
            borderColor: "var(--color-border)",
            borderRadius: "var(--radius-md)",
          }}
        >
          <h2
            className="hero-subheading mb-8"
            style={{ color: "var(--color-text-primary)" }}
          >
            Are you a University?
          </h2>
          <Link href="/university/register">
            <button
              className="px-9 py-4 rounded-sm border text-lg font-bold shadow-lg transition-all duration-300 ease-in-out transform hover:-translate-y-1 hover:shadow-xl"
              style={{
                backgroundColor: "#ffffff",
                color: "var(--color-accent-purple)",
                borderColor: "rgba(80, 62, 189, 0.4)",
              }}
            >
              Register Your University
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
