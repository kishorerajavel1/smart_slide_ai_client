export type MediaEntry = {
  id: string
  data_url?: string | null
  url?: string | null
  content_type?: string | null
}

export type Position = {
  pct?: { x?: number | null; y?: number | null; w?: number | null; h?: number | null }
}

export type RunFont = {
  name?: string | null
  size_pt?: number | null
  bold?: boolean | null
  italic?: boolean | null
  color?: string | null
}

export type Run = { text?: string; font?: RunFont }

export type Paragraph = { text?: string; alignment?: string | null; runs?: Run[] }

export type Element = {
  type?: string
  name?: string
  position?: Position
  text?: string
  media_id?: string
  fill?: { color?: string | null; image?: { media_id?: string | null } | null }
  paragraphs?: Paragraph[]
  rotation?: number | null
  z_order?: number | null
  geometry?: string | null
}

export type Slide = {
  index: number
  background?: { type?: string; color?: string | null; media_id?: string; relationship_id?: string }
  elements: Element[]
  layout?: string
}

export type Spec = {
  slide_size: { width_emu?: number | null; height_emu?: number | null }
  media: MediaEntry[]
  slides: Slide[]
}

export type UploadedSource = {
  id: string
  name: string
  type: string
  url: string
  kind: "pdf" | "deck"
}

export type PresentationRun = {
  id: string
  createdAt: number
  spec: Spec
  sources: UploadedSource[]
}
