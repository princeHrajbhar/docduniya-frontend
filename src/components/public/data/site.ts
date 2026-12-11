// Dummy site-wide content. Replace with real details before launch.

export const siteConfig = {
  name: "DocDuniya",
  tagline: "Find and book trusted doctors across India.",
  email: "support@docduniya.example",
  phone: "+91 98765 43210",
  whatsapp: "+91 91234 56789",
  address: "4th Floor, Prestige Tech Park, Outer Ring Road, Bengaluru 560103",
  hours: "Mon – Sat, 8:00 AM – 9:00 PM IST",
};

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/find-doctor", label: "Find a Doctor" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

export const footerLinks = [
  {
    title: "For patients",
    links: [
      { href: "/find-doctor", label: "Find a doctor" },
      { href: "/find-doctor?mode=video", label: "Video consultation" },
      { href: "/find-doctor?mode=clinic", label: "Book a clinic visit" },
      { href: "/contact", label: "Help & support" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/about#team", label: "Our team" },
      { href: "/about#journey", label: "Our journey" },
      { href: "/contact", label: "Contact us" },
    ],
  },
];

export const cities = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune", "Kolkata", "Jaipur"];
