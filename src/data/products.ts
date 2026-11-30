export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};

const unsplash = (photoId: string) =>
  `https://images.unsplash.com/photo-${photoId}?w=400&q=70&fit=crop`;

export const products: Product[] = [
  {
    id: 'gel-pen-pack',
    categoryId: 'stationery',
    name: 'Smooth Gel Pens, Blue',
    price: 60,
    quantity: 'Pack of 5',
    image: unsplash('1585336261022-680e295ce3fe'),
  },
  {
    id: 'ruled-notebook',
    categoryId: 'stationery',
    name: 'Ruled Lecture Notebook',
    price: 85,
    quantity: '200 pages',
    image: unsplash('1517842645767-c639042777db'),
  },
  {
    id: 'scientific-calculator',
    categoryId: 'study-gear',
    name: 'Scientific Calculator for Engineering Exams',
    price: 1150,
    quantity: '1 unit',
    image: unsplash('1587145820266-a5951ee6f620'),
  },
  {
    id: 'laptop-backpack',
    categoryId: 'study-gear',
    name: 'Laptop Backpack',
    price: 1299,
    quantity: '25 L',
    image: unsplash('1553062407-98eeb64c6a62'),
  },
  {
    id: 'study-headphones',
    categoryId: 'study-gear',
    name: 'Wired Study Headphones',
    price: 899,
    quantity: '1 unit',
    image: unsplash('1505740420928-5e560c06d30e'),
  },
  {
    id: 'choco-chip-cookies',
    categoryId: 'snacks',
    name: 'Choco Chip Cookies',
    price: 40,
    quantity: '150 g',
    image: unsplash('1558961363-fa8fdf82db35'),
  },
  {
    id: 'instant-noodles',
    categoryId: 'snacks',
    name: 'Masala Instant Noodles',
    price: 14,
    quantity: '70 g',
    image: unsplash('1612929633738-8fe44f7ec841'),
  },
  {
    id: 'salted-chips',
    categoryId: 'snacks',
    name: 'Classic Salted Chips',
    price: 20,
    quantity: '52 g',
    image: unsplash('1566478989037-eec170784d0b'),
  },
  {
    id: 'ceramic-mug',
    categoryId: 'bottles',
    name: 'Plain Ceramic Mug',
    price: 249,
    quantity: '350 ml',
    image: unsplash('1514228742587-6b1558fcca3d'),
  },
  {
    id: 'water-bottle',
    categoryId: 'bottles',
    name: 'Packaged Drinking Water',
    price: 20,
    quantity: '1 L',
    image: unsplash('1523362628745-0c100150b504'),
  },
  {
    id: 'steel-bottle',
    categoryId: 'bottles',
    name: 'Insulated Steel Bottle',
    price: 599,
    quantity: '750 ml',
    image: unsplash('1602143407151-7111542de6e8'),
  },
  {
    id: 'desk-lamp',
    categoryId: 'room-essentials',
    name: 'LED Study Desk Lamp',
    price: 749,
    quantity: '1 unit',
    image: unsplash('1507473885765-e6ed057f782c'),
  },
  {
    id: 'hostel-pillow',
    categoryId: 'room-essentials',
    name: 'Soft Hostel Pillow',
    price: 349,
    quantity: '40 x 60 cm',
    image: unsplash('1584100936595-c0654b55a2e2'),
  },
];
