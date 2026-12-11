// Dummy speciality list used by the home page and the doctor finder.

export type Speciality = {
  slug: string;
  name: string;
  icon: string;
  description: string;
  doctors: number;
};

export const specialities: Speciality[] = [
  { slug: "general-physician", name: "General Physician", icon: "🩺", description: "Fever, cold, infections and everyday care", doctors: 1240 },
  { slug: "cardiology", name: "Cardiology", icon: "❤️", description: "Heart health, BP and cholesterol", doctors: 410 },
  { slug: "dermatology", name: "Dermatology", icon: "🧴", description: "Skin, hair and nail problems", doctors: 620 },
  { slug: "pediatrics", name: "Pediatrics", icon: "🧸", description: "Care for infants, children and teens", doctors: 780 },
  { slug: "orthopedics", name: "Orthopedics", icon: "🦴", description: "Bones, joints, back and sports injuries", doctors: 530 },
  { slug: "gynecology", name: "Gynecology", icon: "🌸", description: "Women's health and pregnancy care", doctors: 690 },
  { slug: "dentistry", name: "Dentistry", icon: "🦷", description: "Teeth, gums and oral hygiene", doctors: 950 },
  { slug: "psychiatry", name: "Psychiatry", icon: "🧠", description: "Anxiety, depression and mental wellbeing", doctors: 320 },
];

export function specialityName(slug: string) {
  return specialities.find((s) => s.slug === slug)?.name ?? slug;
}
