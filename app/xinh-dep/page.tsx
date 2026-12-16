
"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BeautyFilter from "@/components/beautypage/BeautyFilter";
import { useCallback, useEffect, useRef, useState } from "react";
import { Category } from "@/types/product";
import SlideShow from "@/components/SlideShow";
import CategoryMenu from "@/components/beautypage/CategoryMenu";
import VideoSlide from "@/components/VideoSlider";
import {Videos} from "@/data/products" 

import Hero from "@/components/Hero";


const skincareNeeds = [
  {
    name: "Làm sạch & Tẩy trang",
    slug: "lam-sach",
  },
  {
    name: "Giảm mụn & Ngừa thâm",
    slug: "kiem-soat-mun",
  },
    {
    name: "Bảo vệ & Chống nắng",
    slug: "bao-ve-chong-nang",
  },
  {
    name: "Làm sáng mịn da",
    slug: "lam-sang-giam-tham",
  },
  {
    name: "Dưỡng ẩm & Phục hồi",
    slug: "duong-am-phuc-hoi",
  },

  {
    name: "Chống lão hóa",
    slug: "chong-lao-hoa",
  },
  {
    name: "Chăm sóc cơ thể",
    slug: "cham-soc-co-the",
  },
]

const makeupNeeds = [
  {
    name: "Nền Hoàn Hảo",
    slug: "nen-hoan-hao",
  },
  {
    name: "Tạo Khối & Bắt Sáng",
    slug: "tao-khoi-bat-sang",
  },
  {
    name: "Mắt Đẹp",
    slug: "mat-dep",
  },
  {
    name: "Má Hồng",
    slug: "ma-hong",
  },
  {
    name: "Môi Xinh",
    slug: "moi-xinh",
  },
]

export default function XinhDep() {
  // =========================
  // STATE
  // =========================

const [selected, setSelected] =
  useState<"skincare" | "makeup">("skincare");

const [selectedNeeds, setSelectedNeeds] =
  useState<string[]>([]);

const [exploring, setExploring] =
  useState(false);

const [switching, setSwitching] =
  useState(false);

  const [categories, setCategories] = useState<Category[]>([])
  const [currentCategory, setCurrentCategory] = useState<Category>();
  const [loading, setLoading] = useState(true)
  const [exploreError, setExploreError] = useState("")
  const [currentTopic, setCurrentTopic] = useState("")
  const exploreRequestRef = useRef(0)

  const updateExploreUrl = useCallback((
    topic: string | null,
    category: string | null,
    replace = false,
    product: string | null = null,
  ) => {
    const params = new URLSearchParams(window.location.search)
    params.delete("topic")
    params.delete("category")

    const query = params.toString()
    const path = topic && category
      ? `/xinh-dep/${encodeURIComponent(topic)}/${encodeURIComponent(category)}${product ? `/${encodeURIComponent(product)}` : ""}`
      : "/xinh-dep"
    const url = `${path}${query ? `?${query}` : ""}${window.location.hash}`
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`

    if (url === currentUrl) return

    if (replace) {
      window.history.replaceState(window.history.state, "", url)
    } else {
      window.history.pushState(window.history.state, "", url)
    }
  }, [])

  // =========================
  // chuyển layout
  // =========================
const handleSwitchType = () => {
  if (switching || exploring) return;

  setSwitching(true);

  setTimeout(() => {
    setSelected((prev) =>
      prev === "skincare"
        ? "makeup"
        : "skincare"
    );

    setSelectedNeeds([]);
    setCategories([]);
    setCurrentCategory(undefined)
    setCurrentTopic("")
    updateExploreUrl(null, null, true)
    setSwitching(false);
  }, 400);
};




  // =========================
  // CURRENT NEEDS
  // =========================

  const currentNeeds =
    selected === "skincare"
      ? skincareNeeds
      : makeupNeeds;

  // =========================
  // RENDER
  // =========================

  // useEffect(() => {
  //     const load = async () => {
  //       setLoading(true)
  
  //       const res = await fetch("/api/product-categories")
  
  //       const data = await res.json()
  
  //       setCategories(data || [])
  //       setLoading(false)
  //     }
  
  //     load()
  //   }, [])

  const handleLoadListProductExplore = useCallback(async (
    topic: string,
    requestedCategory?: string | null,
    replaceUrl = false,
    requestedProduct?: string | null,
  ) => {
    const requestId = ++exploreRequestRef.current

    try {
      setCurrentTopic(topic)
      setExploring(true)
      setLoading(true)
      setExploreError("")
      setCategories([])
      setCurrentCategory(undefined)

      const params = new URLSearchParams({ topic })
      const res = await fetch(`/api/product-categories?${params}`)

      if (!res.ok) {
        throw new Error("Không thể tải sản phẩm")
      }

      const data: unknown = await res.json()

      if (requestId !== exploreRequestRef.current) return

      const nextCategories: Category[] = Array.isArray(data)
        ? data.flatMap((category: unknown) => {
            if (
              typeof category !== "object" ||
              category === null ||
              !("id" in category) ||
              !("name" in category) ||
              !("intro" in category) ||
              !("slug" in category) ||
              typeof category.id !== "number" ||
              typeof category.name !== "string" ||
              (typeof category.intro !== "string" && category.intro !== null) ||
              typeof category.slug !== "string"
            ) {
              return []
            }

            return [{
              id: category.id,
              name: category.name,
              intro: category.intro ?? "",
              slug: category.slug,
            }]
          })
        : []
      const requestedCategoryMatch = nextCategories.find(
        (category) => category.slug === requestedCategory
      )
      const nextCategory = requestedCategoryMatch ?? nextCategories[0]

      setCategories(nextCategories)
      setCurrentCategory(nextCategory)
      updateExploreUrl(
        topic,
        nextCategory?.slug ?? null,
        replaceUrl,
        requestedCategoryMatch ? requestedProduct ?? null : null,
      )
    } catch (error) {
      if (requestId !== exploreRequestRef.current) return
      console.error(error)
      setCategories([])
      setCurrentCategory(undefined)
      setExploreError("Không thể tải danh mục sản phẩm. Em vui lòng thử lại.")
    } finally {
      if (requestId === exploreRequestRef.current) {
        setLoading(false)
        setExploring(false)
      }
    }
  }, [updateExploreUrl])

  const restoreExploreFromUrl = useCallback(() => {
    const params = new URLSearchParams(window.location.search)
    const pathSegments = window.location.pathname.split("/").filter(Boolean)
    const hasExplorePath = pathSegments[0] === "xinh-dep"
    const pathTopic = hasExplorePath ? pathSegments[1] : null
    const pathCategory = hasExplorePath ? pathSegments[2] : null
    const pathProduct = hasExplorePath ? pathSegments[3] : null
    const topic = pathTopic ?? params.get("topic")
    const category = pathTopic
      ? pathCategory
      : params.get("category")
    const product = pathTopic ? pathProduct : null

    if (!topic) {
      exploreRequestRef.current += 1
      setSelectedNeeds([])
      setCurrentTopic("")
      setCategories([])
      setCurrentCategory(undefined)
      setExploreError("")
      setLoading(false)
      setExploring(false)
      return
    }

    const skincareTopic = skincareNeeds.find((need) => need.slug === topic)
    const makeupTopic = makeupNeeds.find((need) => need.slug === topic)
    const selectedTopic = skincareTopic ?? makeupTopic

    if (!selectedTopic) {
      exploreRequestRef.current += 1
      setSelectedNeeds([])
      setCurrentTopic("")
      setCategories([])
      setCurrentCategory(undefined)
      setExploreError("")
      setLoading(false)
      setExploring(false)
      updateExploreUrl(null, null, true)
      return
    }

    setSelected(skincareTopic ? "skincare" : "makeup")
    setSelectedNeeds([selectedTopic.name])
    void handleLoadListProductExplore(topic, category, true, product)
  }, [handleLoadListProductExplore, updateExploreUrl])

  useEffect(() => {
    restoreExploreFromUrl()
    window.addEventListener("popstate", restoreExploreFromUrl)

    return () => window.removeEventListener("popstate", restoreExploreFromUrl)
  }, [restoreExploreFromUrl])

  return (
  <main className="min-h-screen">
    <Navbar />
      <Hero
          as="h1"
          title="Chăm sóc da sáng mịn - Giảm mụn - Làm đẹp"
          subtitle={`Cung cấp thông tin chuyên sâu để em dễ dàng lựa chọn sản phẩm phù hợp với tình trạng da của mình. Các sản phẩm được chọn lọc dựa trên độ Tin Cậy và Yêu Thích dành cho Thương Hiệu từ các nguồn website chính thức, review phân tích từ cộng đồng và các KOL, độ nổi tiếng, uy tín từ nhà cung cấp cùng nhiều tiêu chí khác. `}
          videoSrc="https://ik.imagekit.io/7a7njhuhn/videobg1.mp4"
        />

    <section className="relative w-full px-4 py-8">
      {/* =========================
          BEAUTY FILTER
      ========================= */}

      <div className="mx-auto w-full max-w-xl">
        <BeautyFilter
          type={selected}
          needs={currentNeeds}
          selectedNeeds={selectedNeeds}
          setSelectedNeeds={setSelectedNeeds}
          onSwitch={handleSwitchType}
          switching={switching}
          loadListProduct={handleLoadListProductExplore}
          exploring={exploring}
        />
      </div>

      {exploreError && (
        <p className="mx-auto mt-5 max-w-xl text-center text-sm text-red-300" role="alert">
          {exploreError}
        </p>
      )}

      {/* Load Categories Menu */}
        {categories.length > 0 && (
          <CategoryMenu
            categories={categories}
            type={selected}
            switching={switching}
            activeCategory={currentCategory}
            onChange={(category) => {
              setCurrentCategory(category)
              updateExploreUrl(currentTopic || null, category.slug)
            }}
          />
        )}

      {/* CATEGORY SECTIONS */}
            {!loading &&
            currentCategory && (
            <SlideShow
              title={currentCategory.name}
              intro={currentCategory.intro}
              category={currentCategory.slug}
              type={selected}
                    reviewPath={`/xinh-dep/${encodeURIComponent(currentTopic)}/${encodeURIComponent(currentCategory.slug)}`}

            />
  
              )}

      {/* =========================
          SLIDESHOW
      ========================= */}

{/* {showSlideShow && !loading && (
  <div className="mx-auto mt-10 w-full max-w-7xl magic-reveal">
    {categories.map((cat) => (
      <Section key={cat.id} id={cat.slug}>
        <SlideShow
          title={cat.name}
          intro={cat.intro}
          category={cat.slug}
        />
      </Section>
    ))}
  </div>
)} */}

    </section>
    <VideoSlide videos={Videos} sologan="Bắt đầu hành trình xinh đẹp của riêng em nào" />
    <Footer />
  </main>
  );
}

