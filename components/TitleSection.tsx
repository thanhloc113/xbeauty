
type TitleSectionProps = {
  title: string
  subtitle?: string
  as?: "h1" | "h2" | "h3" | "p"
  colors?: string[]
  className?: string
}

export default function TitleSection({
  title,
  subtitle,
  as = "p",
  colors = [
    "#ff3838",
    "#ff38de",
    "#1cf0ff",
    "#2dff96",
    "#fff562",
    "#ff530f",
    "#ff5959",
  ],
  className = "",
}: TitleSectionProps) {
  const Tag = as
  const isGradient = colors.length > 1

  const textStyle = isGradient
    ? {
        backgroundImage: `linear-gradient(90deg, ${colors.join(",")})`,
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
      }
    : {
        color: colors[0],
      }

  return (
    <section
      className={`
        w-full flex flex-col items-center justify-center
        text-center px-6 py-10 md:py-14
        ${className}
      `}
    >
      <Tag
        style={textStyle}
        className={`
          whitespace-pre-line
          text-2xl md:text-4xl lg:text-5xl
          font-bold
          ${isGradient ? "hero-gradient-animation" : ""}
        `}
      >
        {title}
      </Tag>

      {subtitle && (
        <p className="
          mt-3
          text-sm md:text-base
          text-white/70
          max-w-2xl
          whitespace-pre-line
        ">
          {subtitle}
        </p>
      )}
    </section>
  )
}
