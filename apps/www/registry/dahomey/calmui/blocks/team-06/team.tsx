/**
 * Team 06, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

const teamMembers = [
  {
    name: "Liam Martinez",
    image: "/demo-media/avatars/bot-android.webp",
    role: "Chief Technology Officer",
  },
  {
    name: "Ava Thompson",
    image: "/demo-media/avatars/bot-android.webp",
    role: "Chief Executive Officer",
  },
  {
    name: "Sophia Patel",
    image: "/demo-media/avatars/bot-orb.webp",
    role: "Head of Design",
  },
  {
    name: "Noah Chen",
    image: "/demo-media/avatars/bot-blob.webp",
    role: "Product Manager",
  },
  {
    name: "Emma Garcia",
    image: "/demo-media/avatars/bot-android.webp",
    role: "Software Engineer",
  },
  {
    name: "Ethan Kim",
    image: "/demo-media/avatars/bot-monitor.webp",
    role: "DevOps Engineer",
  },
  {
    name: "Mia Johnson",
    image: "/demo-media/avatars/bot-kinetic.webp",
    role: "Marketing Lead",
  },
  {
    name: "Oliver Singh",
    image: "/demo-media/avatars/bot-kinetic.webp",
    role: "Customer Success Manager",
  },
];

const Team = () => {
  return (
    <div className="mx-auto max-w-7xl px-6 py-20">
      <h2 className="text-balance text-center font-medium text-3xl tracking-tight sm:text-4xl md:text-[2.75rem]">
        Our core team
      </h2>
      <p className="mt-3 text-balance text-center text-lg text-muted-foreground tracking-[-0.01em] md:text-2xl">
        Passionate people building great products
      </p>

      <div className="mt-12 grid grid-cols-1 gap-10 sm:mt-16 sm:grid-cols-2 lg:grid-cols-4">
        {teamMembers.map((member, index) => (
          <div key={index}>
            <div className="aspect-square overflow-hidden rounded-lg">
              <img alt={member.name} src={member.image} />
            </div>
            <p className="mt-4 font-medium text-lg">{member.name}</p>
            <p className="text-muted-foreground">{member.role}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Team;
