"use client";

import { useEffect, useState } from "react";

const slides = [
  {
    title: "Ma Routine",
    description:
      "Savoir en trois secondes ce qu’il faut faire aujourd’hui, cette semaine, ce mois-ci.",
    gradient: "from-[#2B2B2B] via-[#3a3a3a] to-[#F28C28]",
  },
  {
    title: "Management par exception",
    description:
      "Le N+1 valide à 9 h 45. La direction ne voit que les cas au-dessus des seuils.",
    gradient: "from-[#1a1a1a] via-[#F28C28] to-[#dc2626]",
  },
  {
    title: "Projets sous gates",
    description:
      "Rien ne démarre sans contrat signé. L’escalade se déclenche à 80 % des jours vendus.",
    gradient: "from-[#2B2B2B] via-[#16A34A] to-[#F28C28]",
  },
  {
    title: "Cockpit direction",
    description:
      "Comité du lundi 1 h et 16 KPIs. Zéro bruit opérationnel.",
    gradient: "from-[#141414] via-[#2B2B2B] to-[#F28C28]",
  },
];

export default function AuthFeatureCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  const activeSlide = slides[currentIndex]!;

  return (
    <div className="h-full w-full p-3">
      <div className="relative h-full w-full overflow-hidden rounded-2xl">
        {slides.map((slide, index) => (
          <div
            key={slide.title}
            className={`absolute inset-0 bg-linear-to-br transition-opacity duration-700 ${slide.gradient} ${
              index === currentIndex ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden={index !== currentIndex}
          />
        ))}
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/25 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 p-8 text-white">
          <h2 className="mb-3 text-2xl font-semibold">{activeSlide.title}</h2>
          <p className="max-w-md text-sm leading-6 text-white/90">
            {activeSlide.description}
          </p>
          <div className="mt-6 flex items-center justify-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={`${slide.title}-dot`}
                type="button"
                onClick={() => setCurrentIndex(index)}
                className={`h-2.5 rounded-full transition-all ${
                  index === currentIndex ? "w-8 bg-white" : "w-2.5 bg-white/50"
                }`}
                aria-label={`Afficher le slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
