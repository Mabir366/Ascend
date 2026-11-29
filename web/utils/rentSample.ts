// One SAMPLE rental space to demonstrate the rent feature. It is invented: not a real
// listing, address, landlord or price. Keep the "sample" labels wherever it is shown.
export const RENT_SAMPLE = {
  h3: '898c14798c3ffff', // an Opportunity area in Astanaanyar
  lngLat: [107.59945, -6.921495] as [number, number], // centre of that area, not a real shop
  monthlyRentIdr: 3_500_000,
  sizeM2: 24,
  image: '/images/buildings/kiosk-site.png', // 3D render from the project, not a photo of a real place
} as const
