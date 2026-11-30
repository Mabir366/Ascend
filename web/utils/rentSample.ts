// Illustrative rental spaces to demonstrate the rent feature. They are invented: not real
// listings, addresses, landlords or prices. Keep the "Illustration" mark wherever they are shown.
export const RENT_SAMPLE = {
  h3: '898c14798c3ffff', // an Opportunity area in Astanaanyar
  lngLat: [107.59945, -6.921495] as [number, number], // centre of that area
  spaces: [
    {
      id: 'shophouse',
      title: ['Shophouse space', 'Ruko disewakan'],
      lngLat: [107.59945, -6.921495] as [number, number], // a point in the area, not a real shop
      monthlyRentIdr: 3_500_000,
      sizeM2: 24,
      image: '/images/buildings/kiosk-site.png', // 3D render from the project, not a photo
    },
    {
      id: 'two-storey',
      title: ['Two-storey space', 'Ruko dua lantai'],
      lngLat: [107.60025, -6.92215] as [number, number], // a point in the area, not a real shop
      monthlyRentIdr: 5_500_000,
      sizeM2: 48,
      image: '/images/buildings/ashop-site.png', // 3D render from the project, not a photo
    },
  ],
} as const

export type RentSpace = (typeof RENT_SAMPLE.spaces)[number]
