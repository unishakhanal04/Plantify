"use client";

import { useState } from "react";
import Collections from "../components/home/Collections";
import Footer from "../components/home/Footer";
import Gallery from "../components/home/Gallery";
import Header from "../components/home/Header";
import Hero from "../components/home/Hero";
import Lifestyle from "../components/home/Lifestyle";
import Newsletter from "../components/home/Newsletter";

export default function HomePage() {
  const [search, setSearch] = useState("");

  const handleSearch = (term: string) => {
    setSearch(term);
    document.getElementById("collections")?.scrollIntoView();
  };

  return (
    <div id="top">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-50 -translate-y-24 bg-solid px-4 py-2 text-white focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header onSearch={handleSearch} />
      <main id="main-content">
        <Hero />
        <Collections search={search} onClearSearch={() => setSearch("")} />
        <Lifestyle />
        <Gallery />
        <Newsletter />
      </main>
      <Footer />
    </div>
  );
}
