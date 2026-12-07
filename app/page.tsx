import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Tentang from "@/components/Tentang";
import CaraLapor from "@/components/CaraLapor";
import FormPengaduan from "@/components/FormPengaduan";
import FAQ from "@/components/FAQ";
import Kontak from "@/components/Kontak";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Lewati ke konten utama
      </a>
      <Navbar />
      <main id="konten">
        <Hero />
        <Tentang />
        <CaraLapor />
        <FormPengaduan />
        <FAQ />
        <Kontak />
      </main>
      <Footer />
    </>
  );
}
