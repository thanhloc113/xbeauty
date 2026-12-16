import { createPageMetadata } from "@/lib/seo"
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Gallery from "@/components/Gallery";
import Item from "@/components/Item";
import Section from "@/components/Section";
import Footer from "@/components/Footer";
import DreamyExperience from "@/components/DreamyExperience";
import TitleSection from "@/components/TitleSection";

export const metadata = createPageMetadata(
  "Làm đẹp và thư giãn mỗi ngày",
  "Khám phá skincare, làm đẹp và những trải nghiệm thư giãn tại Dear My Darling.",
  "/",
)

export default function Page() {
  
  return (
    <main>

    

      <Navbar />
      {/* <Hero
        as="h1"
        title={'Chào em bé\nHôm nay em bé thích gì nè ?'}
      /> */}
      <DreamyExperience
        videoSrc="https://ik.imagekit.io/7a7njhuhn/beautiful-relaxing-christmas-music-2025-top-christmas-songs-1097963584206722457.mp4"
        posterSrc=""   
  
      />

    <Section>
      <TitleSection
        title="Chào em bé! Hôm nay em bé thích gì nè ?"
        // subtitle=""
      />
      <Gallery >
        <Item
          title="💖 Skincare & Beauty 💖"
          media="video/video4.mp4"
          ratio="vertical"
          type="video"
          link="/xinh-dep"
          buttonText="Bắt đầu"
        />

        <Item
          title="💓Vitamin Sea💓"
          media="video/video5.mp4"
          ratio="vertical"
          type="video"
          link="/di-bien"
          buttonText="Let's go"
          zoomVideo={1.1}
        />

        <Item
          title="💖 Relaxing Today 💖"
          media="video/cauvong2.mp4"
          ratio="vertical"
          type="video"
          link="/troi-mua"
          buttonText="Khám phá"
        />
    </Gallery>

      </Section>
      <Footer />

    </main>
  );
}