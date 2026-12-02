export type RecyclingStation = {
  id: string
  name: string
  location: string
  accepts: readonly string[]
  photo?: string
  mapPoint?: string
  verifiedOn: string
  source: string
}

export const stations: readonly RecyclingStation[] = []
