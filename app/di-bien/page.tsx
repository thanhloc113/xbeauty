import { createPageMetadata } from "@/lib/seo";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Footer from "@/components/Footer";
import VideoSlide from "@/components/VideoSlider";
import { SeaVideo } from "@/data/products";
import OceanCard from "@/components/OceanCard";
import SlideShow from "@/components/SlideShow";

export const metadata = createPageMetadata(
  "Đi biển và chăm sóc da chống nắng",
  "Khám phá nội dung về biển, thư giãn và gợi ý sản phẩm chống nắng khi đi biển.",
  "/di-bien",
)

export default function DiBien() {
  return (
    <main>

      <Navbar />
      <Hero
        as="h1"
        title="Mọi nỗi buồn sẽ theo sóng biển cuốn vào đại dương xanh !"
        videoSrc="https://archive.org/download/snaptik.vn_7671896936160529671/snaptik.vn_7671896936160529671.mp4"
      />

      <VideoSlide videos={SeaVideo} />

      {/* <div className="mx-auto flex w-full max-w-5xl justify-center mt-5 mb-20">
        <WeatherCard />
      </div> */}

      <div className="mx-auto flex w-full max-w-6xl justify-center mt-5 mb-20">
        <OceanCard/>
      </div>
      
      <div className="mx-auto flex w-full max-w-6xl justify-center mt-5 mb-20">
          <SlideShow
            type="makeup"
            category={'kem_chong_nang'}
            title={`Đừng Quên Kem Chống Nắng Khi Đi Biển`}
            intro="Biển, cát và mặt bê tông có thể phản xạ tia UV ngay cả khi ngồi trong bóng râm. Vì thế việc bôi kem chống nắng không chỉ giúp bảo vệ da toàn diện mà còn có thể hạn chế các vấn đề về lão hóa da"
          />
      </div>


      <Footer />

    </main>
  );
}