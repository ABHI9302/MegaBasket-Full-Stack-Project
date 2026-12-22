
import React, { useState, useEffect } from "react";

import hero1 from "/assets/home-page/Hero/hero-desktop.png";
import hero2 from "/assets/home-page/Hero/headphone.png";
import hero3 from "/assets/home-page/Hero/watch.png";

const slides = [
  {
    subtitle: "Beats Solo",
    title: "WIRELESS HEADPHONE",
    description: "Experience amazing sound quality with our latest headphones.",
    price: "₹2,999",
    image: hero2,
    buttonText: "Shop Now",
  },
  {
    subtitle: "Smart Technology",
    title: "SMART WATCH",
    description: "Stay connected and track your daily activities in style.",
    price: "₹1,999",
    image: hero3,
    buttonText: "Explore Now",
  },
  {
    subtitle: "New Collection",
    title: "FASHION STYLE",
    description: "Discover the latest collection at amazing prices.",
    price: "₹999",
    image: hero1,
    buttonText: "Shop Now",
  },
];

function Hero() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((previous) => (previous + 1) % slides.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const slide = slides[current];

  return (
    <>
      <section className="px-4 md:px-16 py-10">
        <div className="relative min-h-[420px] md:min-h-[500px] bg-gradient-to-r from-gray-100 to-gray-200 rounded-3xl overflow-hidden flex flex-col md:flex-row items-center justify-between px-6 md:px-16 py-10">

          {/* LEFT CONTENT */}
          <div
            key={current}
            className="w-full md:w-1/2 z-10 text-center md:text-left animate-fade"
          >
            <p className="text-lg md:text-2xl text-gray-500 font-semibold">
              {slide.subtitle}
            </p>

            <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 mt-3">
              {slide.title}
            </h1>

            <p className="text-gray-600 mt-5 max-w-md mx-auto md:mx-0">
              {slide.description}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-5">
              {slide.price}
            </h2>

            <a
              href="/products"
              className="inline-block mt-7 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-full transition duration-300"
            >
              {slide.buttonText}
            </a>
          </div>

          {/* RIGHT IMAGE */}
          <div
            key={`image-${current}`}
            className="w-full md:w-1/2 flex justify-center items-center mt-8 md:mt-0 animate-fade"
          >
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full max-w-[420px] h-[250px] md:h-[380px] object-contain"
            />
          </div>

          {/* SLIDER DOTS */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-3">
            {slides.map((item, index) => (
              <button
                key={index}
                onClick={() => setCurrent(index)}
                aria-label={`Show slide ${index + 1}`}
                className={`h-3 rounded-full transition-all duration-300 ${
                  current === index
                    ? "bg-orange-500 w-8"
                    : "bg-gray-400 w-3"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      <style>{`
        @keyframes fade {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade {
          animation: fade 0.7s ease-in-out;
        }
      `}</style>
    </>
  );
}

export default Hero;
