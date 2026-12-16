import { createPageMetadata } from "@/lib/seo";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Gallery from "@/components/Gallery";
import Item from "@/components/Item";
import Section from "@/components/Section";
import Footer from "@/components/Footer";

export const metadata = createPageMetadata(
  "Chọn trải nghiệm làm đẹp hoặc đi biển",
  "Khám phá các lựa chọn skincare, làm đẹp và trải nghiệm đi biển tại Dear My Darling.",
  "/nhan-qua",
)

export default function Page() {
  return (
    <main>

      <Navbar />
      {/* <Hero
        as="h1"
        title="Em bé cần anh giúp gì nè ?"
      /> */}


    <Section>
      <Gallery >
        <Item
          title="💖 Em muốn xinh đẹp 💖"
          media="video/video4.mp4"
          ratio="vertical"
          type="video"
          link="/xinh-dep"
          buttonText="Anh ơii"
        />
        <Item
          title="💓Em muốn đi biển 💓"
          media="video/video5.mp4"
          ratio="vertical"
          type="video"
          link="/di-bien"
          buttonText="Anh ưii"
          zoomVideo={1.1}
        />
    </Gallery>

      </Section>
      

      <Footer />

    </main>
  );
}