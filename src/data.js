export const WORKS_DATA = [
  {
    id: 'ARC', 
    title: 'ARCHITECTURE',
    description: 'Merging physical structures with digital layers.',
    projects: [
      { id: 'arch-1', title: 'Tajvand Villa, Ajman', desc: 'A vertical city concept.' }, // فقط تایتل عوض شد
      { id: 'arch-2', title: 'Other', desc: 'Exhibition of nothingness.' },
    ]
  },
  {
    id: 'IND', 
    title: 'INTERIOR DESIGN',
    description: 'Spaces that breathe and react to humans.',
    projects: [
      { id: 'int-1', 
        title: 'Mr. Sabeti Villa, London', 
        desc: 'Adaptive lighting system.',
        details: 'Experience the future of relaxation. The environment adapts to your biometric data.',
        // مطمئن شوید تصویر در پوشه public/images است
        image: '/images/int-1.webp', 
        // آدرس دقیق تور طبق تصویری که فرستادید:
        tourLink: '/tours/int-1/Index.html' },
      { id: 'int-2', title: 'other', desc: 'Augmented cooking aid.' },
    ]
  },
  {
    id: 'DGD', 
    title: 'DIGITAL DESIGN',
    description: 'Creating immersive virtual experiences.',
    projects: [
      { id: 'digi-1', title: 'VR & AR', desc: 'Virtual ownership space.' },
      { id: 'digi-2', title: 'Web Designing', desc: 'Interface for the new web.' },
    ]
  },
  {
    id: 'LAB', 
    title: 'LAB',
    description: 'Artifacts for the post-human era.',
    projects: [
      { id: 'LAB-1', title: 'White Tower', desc: 'Anti-gravity seating.' },
      { id: 'LAB-2', title: '', desc: 'Physical data visualization.' },
    ]
  }
];