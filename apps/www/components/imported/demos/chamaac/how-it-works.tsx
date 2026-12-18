"use client";

/**
 * How It Works demo, from Chamaac (https://chamaac.com).
 * Copyright (c) 2026 Amarnath. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import HowItWorks from "@/registry/dahomey/chamaac/how-it-works/how-it-works"

function HowItWorksDemo() {
  const features = [
    {
      title: "Create Account",
      description:
        "Sign up in minutes. Enter your details and verify your email to get started.",
      colors: {
        bg: "bg-primary/10",
        text: "text-primary",
        border: "border-primary/15",
      },
    },
    {
      title: "Verify Identity",
      description:
        "Complete your profile verification to ensure secure transactions and compliance.",
      colors: {
        bg: "bg-primary/10",
        text: "text-primary",
        border: "border-primary/15",
      },
    },
    {
      title: "Select Plan",
      description:
        "Choose from a variety of investment plans tailored to your financial goals.",
      colors: {
        bg: "bg-brand-2/10",
        text: "text-brand-2",
        border: "border-brand-2/15",
      },
    },
    {
      title: "Analyze & Invest",
      description:
        "Review returns and make your first investment with confidence.",
      colors: {
        bg: "bg-primary/10",
        text: "text-primary",
        border: "border-primary/15",
      },
    },
    {
      title: "Track Growth",
      description:
        "Monitor your portfolio in real-time and watch your wealth grow over time.",
      colors: {
        bg: "bg-primary/10",
        text: "text-primary",
        border: "border-primary/15",
      },
    },
  ];

  const stepPositions = [
    { className: "md:absolute md:top-0 md:left-[15%]", rotate: "rotate-6" },
    {
      className: "md:absolute md:top-[120px] md:right-[15%]",
      rotate: "-rotate-6",
    },
    {
      className: "md:absolute md:top-[450px] md:left-[15%]",
      rotate: "rotate-6",
    },
    {
      className: "md:absolute md:top-[570px] md:right-[10%]",
      rotate: "-rotate-6",
    },
    {
      className: "md:absolute md:top-[850px] md:left-[15%]",
      rotate: "rotate-6",
    },
  ];

  return (
    <div className="w-full">
      <HowItWorks features={features} stepPositions={stepPositions} />
    </div>
  );
}


export default HowItWorksDemo
