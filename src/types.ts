export interface Cylinder {
  id: string
  brand: string
  company: string
  height: number
  circumference: number
  pieces: number
  warehouse: string
  created_at: string
}

export type CylinderInput = Omit<Cylinder, 'id' | 'created_at'>
