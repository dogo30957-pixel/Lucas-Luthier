import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Store from "./components/Store.jsx";
import Services from "./components/Services.jsx";
import Requests from "./components/Requests.jsx";
import Instruments from "./components/Instruments.jsx";
import About from "./components/About.jsx";
import Faq from "./components/Faq.jsx";
import Location from "./components/Location.jsx";
import FinalCta from "./components/FinalCta.jsx";
import Footer from "./components/Footer.jsx";
import FloatingWhatsApp from "./components/FloatingWhatsApp.jsx";
import { useCatalog } from "./lib/useCatalog.js";

export default function App() {
  const catalog = useCatalog();
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Store products={catalog.products} loading={catalog.loading} error={catalog.productsError} />
        <Services />
        <Requests />
        <Instruments specialties={catalog.specialties} />
        <About />
        <Faq faqs={catalog.faqs} />
        <Location />
        <FinalCta />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
