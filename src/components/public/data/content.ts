// Dummy page content for the public site. Replace with CMS/API data later.

export type Stat = { value: string; label: string };
export type Feature = { icon: string; title: string; description: string };
export type Step = { title: string; description: string };
export type Faq = { question: string; answer: string };

/* ---------- Home ---------- */

export const homeStats: Stat[] = [
  { value: "10,000+", label: "Verified doctors" },
  { value: "5 Lakh+", label: "Happy patients" },
  { value: "120+", label: "Cities covered" },
  { value: "4.8/5", label: "Average rating" },
];

export const bookingSteps: Step[] = [
  { title: "Search", description: "Find doctors by speciality, symptom, city or clinic name." },
  { title: "Compare", description: "Check experience, ratings, fees and the next free slot." },
  { title: "Book", description: "Pick an in-clinic visit or a video consultation in a few taps." },
  { title: "Get care", description: "Consult, get your e-prescription and follow-up reminders." },
];

export const whyChooseUs: Feature[] = [
  { icon: "✅", title: "Verified doctors", description: "Every doctor is checked against their medical council registration." },
  { icon: "⚡", title: "Book in 60 seconds", description: "See real-time slots and confirm instantly, without phone calls." },
  { icon: "💰", title: "Transparent fees", description: "Consultation fees are shown upfront. No hidden charges." },
  { icon: "🎥", title: "Video or in-clinic", description: "Consult from home or visit a clinic near you, your choice." },
  { icon: "🔒", title: "Private & secure", description: "Your health records are encrypted and shared only with your consent." },
  { icon: "🌐", title: "Your language", description: "Talk to doctors in Hindi, English and 10+ regional languages." },
];

export type Testimonial = { name: string; meta: string; quote: string; rating: number };

export const testimonials: Testimonial[] = [
  { name: "Rohit Verma", meta: "Patient · Delhi", rating: 5, quote: "I booked a cardiologist for my father within minutes. The doctor explained everything clearly. Truly a lifesaver." },
  { name: "Meera Nair", meta: "Patient · Kochi", rating: 5, quote: "Video consultation at midnight for my child's fever. The pediatrician was calm and the prescription came instantly." },
  { name: "Aman Gupta", meta: "Patient · Jaipur", rating: 4, quote: "Transparent fees and genuine reviews helped me pick the right orthopedic surgeon for my knee." },
  { name: "Dr. Neha Joshi", meta: "Dermatologist · Pune", rating: 5, quote: "DocDuniya helped me reach patients beyond my city. Managing appointments is effortless." },
  { name: "Fatima Shaikh", meta: "Patient · Mumbai", rating: 5, quote: "Being able to consult in Hindi made a huge difference for my mother. Highly recommended!" },
  { name: "Dr. Suresh Kumar", meta: "General Physician · Patna", rating: 5, quote: "The scheduling tools save my staff hours every week and no-shows have dropped a lot." },
];

/* ---------- About ---------- */

export const aboutStats: Stat[] = [
  { value: "2019", label: "Founded in Bengaluru" },
  { value: "10,000+", label: "Doctors on the platform" },
  { value: "500+", label: "Partner hospitals" },
  { value: "25 Lakh+", label: "Consultations booked" },
];

export const missionVision = [
  { icon: "🎯", title: "Our mission", description: "Make quality healthcare simple to find, easy to book and affordable for every Indian family." },
  { icon: "🔭", title: "Our vision", description: "An India where no one delays care because they couldn't find the right doctor in time." },
  { icon: "🤝", title: "Our promise", description: "Verified doctors, honest reviews and transparent pricing, every single time." },
];

export const coreValues: Feature[] = [
  { icon: "❤️", title: "Patients first", description: "Every decision starts with what is best for the patient." },
  { icon: "🛡️", title: "Trust & safety", description: "We verify every doctor and protect every record." },
  { icon: "💡", title: "Keep it simple", description: "Healthcare is stressful enough. Our product shouldn't be." },
  { icon: "🌱", title: "Always improving", description: "We listen to patients and doctors and ship improvements weekly." },
];

export const milestones = [
  { year: "2019", title: "The idea", description: "Started in a small Bengaluru office with 50 doctors and one goal: make booking a doctor painless." },
  { year: "2020", title: "Video consultations", description: "Launched secure video consultations so patients could get care safely from home." },
  { year: "2022", title: "100 cities", description: "Expanded to 100+ cities with doctors consulting in 12 languages." },
  { year: "2024", title: "Digital health records", description: "Introduced e-prescriptions and health records that patients fully control." },
  { year: "2026", title: "10,000+ doctors", description: "Crossed 10,000 verified doctors and 25 lakh consultations booked." },
];

export const team = [
  { name: "Aditya Kapoor", role: "Co-founder & CEO", bio: "Former product lead in health-tech. Believes great care starts with easy access." },
  { name: "Dr. Shalini Rao", role: "Co-founder & Chief Medical Officer", bio: "Physician with 15 years of practice. Leads doctor verification and quality." },
  { name: "Karan Malhotra", role: "Chief Technology Officer", bio: "Builds the secure, reliable platform that powers every booking." },
  { name: "Neha Bhatia", role: "Head of Patient Experience", bio: "Runs our 24/7 care team and makes sure every patient feels heard." },
];

/* ---------- Contact ---------- */

export const offices = [
  { city: "Bengaluru", label: "Head office", address: "4th Floor, Prestige Tech Park, Outer Ring Road, Bengaluru 560103", phone: "+91 98765 43210" },
  { city: "Mumbai", label: "Regional office", address: "12th Floor, One BKC, Bandra Kurla Complex, Mumbai 400051", phone: "+91 98765 43211" },
  { city: "Delhi NCR", label: "Regional office", address: "Tower B, Cyber Greens, DLF Phase 3, Gurugram 122002", phone: "+91 98765 43212" },
];

export const supportHours = [
  { day: "Monday – Friday", time: "8:00 AM – 9:00 PM" },
  { day: "Saturday", time: "9:00 AM – 7:00 PM" },
  { day: "Sunday", time: "10:00 AM – 4:00 PM" },
  { day: "Public holidays", time: "Chat support only" },
];

export const contactFaqs: Faq[] = [
  { question: "How do I reschedule or cancel an appointment?", answer: "Open your booking confirmation and choose Reschedule or Cancel. Cancellations made at least 2 hours before the slot get a full refund." },
  { question: "How soon will I hear back after sending a message?", answer: "Our care team replies to most messages within 2 working hours. Urgent booking issues are handled first." },
  { question: "I'm a doctor. How can I join DocDuniya?", answer: "Choose \"Join as a doctor\" in the contact form. Our onboarding team will verify your registration and set up your profile within 48 hours." },
  { question: "Is my health information safe?", answer: "Yes. All records are encrypted and only shared with doctors you consult. We never sell your data." },
];

/* ---------- Find a doctor ---------- */

export const consultModes = [
  { icon: "🏥", title: "In-clinic visit", points: ["Physical examination and tests", "Choose a clinic near you", "Pay at the clinic or online"], cta: "Find clinic doctors", href: "/find-doctor?mode=clinic#results" },
  { icon: "🎥", title: "Video consultation", points: ["Consult from home in 10 minutes", "Secure, private video call", "E-prescription after the call"], cta: "Find video doctors", href: "/find-doctor?mode=video#results" },
];

export const findDoctorSteps: Step[] = [
  { title: "Filter", description: "Narrow down by speciality, city, consultation type and availability." },
  { title: "Choose a slot", description: "Pick a time that works for you from the doctor's live calendar." },
  { title: "Confirm", description: "Get an instant confirmation on SMS and email with all the details." },
];

export const trustPoints: Feature[] = [
  { icon: "🪪", title: "Registration verified", description: "Each doctor's medical council registration is checked before they go live." },
  { icon: "⭐", title: "Genuine reviews", description: "Only patients who actually consulted can leave a review." },
  { icon: "🧾", title: "Fees shown upfront", description: "What you see is what you pay. No surprise charges at the clinic." },
];

export const findDoctorFaqs: Faq[] = [
  { question: "Are all doctors on DocDuniya verified?", answer: "Yes. We verify medical registration, qualifications and clinic details before a profile is listed." },
  { question: "What does a video consultation cost?", answer: "Video consultation fees are set by each doctor and shown on their card, usually between ₹300 and ₹1,000." },
  { question: "Can I book for a family member?", answer: "Of course. Just enter the patient's name and age while booking." },
  { question: "What if the doctor is running late?", answer: "You'll get an SMS update. If a consultation doesn't happen, you get a full refund." },
];
