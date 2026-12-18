/**
 * Testimonials 05, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Separator } from "../../primitives/separator";

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Product Designer at Atelier Nokoué",
    avatar: "/demo-media/avatars/bot-android.webp",
    testimonial:
      "This product completely changed the way I work. The interface is intuitive and the performance is top-notch.",
  },
  {
    name: "Raj Mehta",
    role: "Frontend Developer at Lagune Studio",
    avatar: "/demo-media/avatars/bot-android.webp",
    testimonial:
      "It’s rare to find a tool that blends design and usability so well. Highly recommend it to all developers!",
  },
  {
    name: "Emily Chen",
    role: "Marketing Manager at Atlantique Fret",
    avatar: "/demo-media/avatars/bot-orb.webp",
    testimonial:
      "The experience has been seamless from day one. Great support, fast delivery, and amazing value.",
  },
  {
    name: "Daniel Kim",
    role: "CTO at Ouémé Data",
    avatar: "/demo-media/avatars/bot-kinetic.webp",
    testimonial:
      "We integrated this solution into our workflow and saw an instant boost in productivity and collaboration.",
  },
  {
    name: "Aisha Patel",
    role: "Software Engineer at Cauri Pay",
    avatar: "/demo-media/avatars/bot-android.webp",
    testimonial:
      "I've used several tools in this category, but nothing matches the polish and reliability of this one.",
  },
  {
    name: "Liam Garcia",
    role: "Startup Founder",
    avatar: "/demo-media/avatars/bot-monitor.webp",
    testimonial:
      "As a founder, I care about speed and simplicity. This product delivers on both fronts beautifully.",
  },
];

const Testimonials = () => {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:py-20">
      <h2 className="text-center font-medium text-4xl tracking-tight md:text-4xl">
        Testimonials
      </h2>
      <p className="mt-2.5 text-balance text-center text-lg text-muted-foreground sm:text-2xl">
        What our customers say about us
      </p>

      <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {testimonials.map(({ name, avatar, role, testimonial }, index) => (
          <div
            className="relative flex flex-col rounded-lg bg-muted/70 px-5 pt-10 pb-3"
            key={index}
          >
            {/* Quote */}
            <span className="absolute top-2 left-4 font-satoshi text-8xl text-foreground/30">
              &ldquo;
            </span>

            <p className="grow py-6 font-medium text-lg">{testimonial}</p>
            <Separator />
            <div className="flex items-center gap-3 py-3.5">
              <img alt="" className="h-10 w-10 rounded-full" src={avatar} />
              <div className="flex flex-col">
                <p className="font-medium">{name}</p>
                <p className="text-muted-foreground text-sm">{role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Testimonials;
