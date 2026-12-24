export type FlashSaleStatus =
  | "none"
  | "coming"
  | "active"
  | "ended"

export function getFlashSaleStatus(
  timeStart?: string | null,
  timeEnd?: string | null,
): FlashSaleStatus {
  if (!timeStart || !timeEnd) {
    return "none"
  }

  const now = Date.now()
  const start = new Date(timeStart).getTime()
  const end = new Date(timeEnd).getTime()

  if (now < start) {
    return "coming"
  }

  if (now < end) {
    return "active"
  }

  return "ended"
}
