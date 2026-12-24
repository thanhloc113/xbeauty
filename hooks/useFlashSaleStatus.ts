import { useEffect, useState } from "react"
import { getFlashSaleStatus, type FlashSaleStatus } from "@/utils/flashSaleStatus"

export type { FlashSaleStatus } from "@/utils/flashSaleStatus"

export function useFlashSaleStatus(
  timeStart?: string | null,
  timeEnd?: string | null
) {
  const [status, setStatus] =
    useState<FlashSaleStatus>(() =>
      getFlashSaleStatus(timeStart, timeEnd)
    )

  useEffect(() => {
    if (!timeStart || !timeEnd) {
      return
    }

    const start = new Date(timeStart).getTime()
    const end = new Date(timeEnd).getTime()

    let timer: ReturnType<typeof setTimeout>

    const updateStatus = () => {
      const now = Date.now()

      if (now < start) {
        setStatus("coming")

        timer = setTimeout(
          updateStatus,
          start - now
        )

        return
      }

      if (now < end) {
        setStatus("active")

        timer = setTimeout(
          updateStatus,
          end - now
        )

        return
      }

      setStatus("ended")
    }

    updateStatus()

    return () => {
      clearTimeout(timer)
    }
  }, [timeStart, timeEnd])

  return status
}