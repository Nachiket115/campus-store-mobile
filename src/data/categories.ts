export type Category = {
  id: string;
  name: string;
  image: string;
};

export const categories: Category[] = [
  {
    id: 'stationery',
    name: 'Stationery',
    image: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400&q=70&fit=crop',
  },
  {
    id: 'snacks',
    name: 'Snacks',
    image: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400&q=70&fit=crop',
  },
  {
    id: 'study-gear',
    name: 'Study Gear',
    image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400&q=70&fit=crop',
  },
  {
    id: 'bottles',
    name: 'Bottles & Mugs',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=70&fit=crop',
  },
  {
    id: 'room-essentials',
    name: 'Room Essentials',
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&q=70&fit=crop',
  },
  {
    id: 'lab-supplies',
    name: 'Lab Supplies',
    image: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=400&q=70&fit=crop',
  },
];
