import PageMotion from "@/components/PageMotion";
import Nav from "@/components/Nav";
import SmileWall from "@/components/SmileWall";
import Story from "@/components/Story";
import Reveal from "@/components/Reveal";
import Numbers from "@/components/Numbers";
import Plan from "@/components/Plan";
import Whitening from "@/components/Whitening";
import Treatments from "@/components/Treatments";
import Reviews from "@/components/Reviews";
import Faq from "@/components/Faq";
import Book from "@/components/Book";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <PageMotion />
      <Nav />
      <main>
        <Story />
        <SmileWall />
        <Reveal />
        <Numbers />
        <Plan />
        <Whitening />
        <Treatments />
        <Reviews />
        <Faq />
        <Book />
      </main>
      <Footer />
    </>
  );
}
