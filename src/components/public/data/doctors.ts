// Dummy doctor directory. Replace with API data later.

export type ConsultMode = "clinic" | "video";

export type Doctor = {
  id: string;
  name: string;
  speciality: string; // matches Speciality.slug
  qualifications: string;
  experience: number;
  rating: number;
  reviews: number;
  fee: number;
  city: string;
  clinic: string;
  languages: string[];
  modes: ConsultMode[];
  availableToday: boolean;
  nextSlot: string;
};

export const doctors: Doctor[] = [
  { id: "d1", name: "Dr. Ananya Sharma", speciality: "cardiology", qualifications: "MBBS, MD, DM (Cardiology)", experience: 16, rating: 4.9, reviews: 1284, fee: 900, city: "Bengaluru", clinic: "HeartCare Clinic, Indiranagar", languages: ["English", "Hindi", "Kannada"], modes: ["clinic", "video"], availableToday: true, nextSlot: "Today, 5:30 PM" },
  { id: "d2", name: "Dr. Rahul Mehta", speciality: "general-physician", qualifications: "MBBS, MD (Medicine)", experience: 11, rating: 4.8, reviews: 2140, fee: 400, city: "Mumbai", clinic: "Mehta Family Clinic, Andheri", languages: ["English", "Hindi", "Marathi"], modes: ["clinic", "video"], availableToday: true, nextSlot: "Today, 4:00 PM" },
  { id: "d3", name: "Dr. Priya Nair", speciality: "dermatology", qualifications: "MBBS, MD (Dermatology)", experience: 9, rating: 4.7, reviews: 860, fee: 700, city: "Chennai", clinic: "SkinFirst Clinic, Adyar", languages: ["English", "Tamil", "Malayalam"], modes: ["clinic"], availableToday: false, nextSlot: "Tomorrow, 11:00 AM" },
  { id: "d4", name: "Dr. Arjun Reddy", speciality: "orthopedics", qualifications: "MBBS, MS (Ortho)", experience: 14, rating: 4.8, reviews: 1012, fee: 800, city: "Hyderabad", clinic: "BoneWell Hospital, Banjara Hills", languages: ["English", "Telugu", "Hindi"], modes: ["clinic", "video"], availableToday: true, nextSlot: "Today, 7:00 PM" },
  { id: "d5", name: "Dr. Kavita Joshi", speciality: "gynecology", qualifications: "MBBS, MS (OBG)", experience: 18, rating: 4.9, reviews: 1530, fee: 850, city: "Pune", clinic: "Motherhood Clinic, Kothrud", languages: ["English", "Hindi", "Marathi"], modes: ["clinic", "video"], availableToday: false, nextSlot: "Tomorrow, 10:30 AM" },
  { id: "d6", name: "Dr. Sameer Khan", speciality: "psychiatry", qualifications: "MBBS, MD (Psychiatry)", experience: 10, rating: 4.8, reviews: 640, fee: 1000, city: "Delhi", clinic: "MindSpace Centre, Saket", languages: ["English", "Hindi", "Urdu"], modes: ["video"], availableToday: true, nextSlot: "Today, 8:15 PM" },
  { id: "d7", name: "Dr. Meera Iyer", speciality: "pediatrics", qualifications: "MBBS, MD (Pediatrics)", experience: 12, rating: 4.9, reviews: 1890, fee: 600, city: "Bengaluru", clinic: "Little Steps Clinic, Jayanagar", languages: ["English", "Kannada", "Tamil"], modes: ["clinic", "video"], availableToday: true, nextSlot: "Today, 6:00 PM" },
  { id: "d8", name: "Dr. Vikram Singh", speciality: "dentistry", qualifications: "BDS, MDS (Endodontics)", experience: 8, rating: 4.6, reviews: 520, fee: 500, city: "Jaipur", clinic: "SmileCraft Dental, C-Scheme", languages: ["English", "Hindi"], modes: ["clinic"], availableToday: true, nextSlot: "Today, 3:30 PM" },
  { id: "d9", name: "Dr. Sneha Banerjee", speciality: "dermatology", qualifications: "MBBS, DDVL", experience: 7, rating: 4.7, reviews: 410, fee: 600, city: "Kolkata", clinic: "Glow Skin Clinic, Salt Lake", languages: ["English", "Bengali", "Hindi"], modes: ["clinic", "video"], availableToday: false, nextSlot: "Mon, 12:00 PM" },
  { id: "d10", name: "Dr. Imran Qureshi", speciality: "cardiology", qualifications: "MBBS, MD, DNB (Cardiology)", experience: 20, rating: 4.8, reviews: 2210, fee: 1200, city: "Delhi", clinic: "Apex Heart Institute, Vasant Kunj", languages: ["English", "Hindi", "Urdu"], modes: ["clinic"], availableToday: false, nextSlot: "Tomorrow, 9:00 AM" },
  { id: "d11", name: "Dr. Lakshmi Rao", speciality: "general-physician", qualifications: "MBBS, DNB (Family Medicine)", experience: 6, rating: 4.6, reviews: 380, fee: 300, city: "Hyderabad", clinic: "CareFirst Clinic, Madhapur", languages: ["English", "Telugu"], modes: ["video"], availableToday: true, nextSlot: "Today, 2:45 PM" },
  { id: "d12", name: "Dr. Nikhil Deshpande", speciality: "orthopedics", qualifications: "MBBS, MS, Fellowship (Sports Medicine)", experience: 13, rating: 4.7, reviews: 760, fee: 900, city: "Mumbai", clinic: "ActiveLife Ortho, Bandra", languages: ["English", "Hindi", "Marathi"], modes: ["clinic", "video"], availableToday: true, nextSlot: "Today, 6:45 PM" },
];

export const featuredDoctors = doctors.filter((d) => ["d1", "d2", "d7", "d4"].includes(d.id));
