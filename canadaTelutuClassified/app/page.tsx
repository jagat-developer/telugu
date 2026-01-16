import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import CategoryShortcuts from "@/components/CategoryShortcuts";
import FeaturedListings from "@/components/FeaturedListings";
import MainFeed from "@/components/MainFeed";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <CategoryShortcuts />
        <FeaturedListings />
        <MainFeed />
      </main>
      <Footer />
    </>
  );
}
