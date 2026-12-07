INSERT INTO public.category (name, image)
VALUES
  ('Stationery', 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400&q=70&fit=crop'),
  ('Snacks', 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400&q=70&fit=crop'),
  ('Study Gear', 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400&q=70&fit=crop'),
  ('Bottles & Mugs', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=70&fit=crop'),
  ('Room Essentials', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&q=70&fit=crop'),
  ('Lab Supplies', 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=400&q=70&fit=crop')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.products (name, category_id, quantity, price, image)
SELECT v.name, c.id, v.quantity, v.price, v.image
FROM (VALUES
  ('Stationery', 'Smooth Gel Pens, Blue', 'Pack of 5', 60, 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=400&q=70&fit=crop'),
  ('Stationery', 'Ruled Lecture Notebook', '200 pages', 85, 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=400&q=70&fit=crop'),
  ('Stationery', 'Neon Highlighters', 'Pack of 4', 120, 'https://placehold.co/400x400/png?text=Highlighters'),
  ('Stationery', 'Sticky Notes Pad', '100 sheets', 45, 'https://placehold.co/400x400/png?text=Sticky+Notes'),
  ('Snacks', 'Choco Chip Cookies', '150 g', 40, 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&q=70&fit=crop'),
  ('Snacks', 'Masala Instant Noodles', '70 g', 14, 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400&q=70&fit=crop'),
  ('Snacks', 'Classic Salted Chips', '52 g', 20, 'https://images.unsplash.com/photo-1621447504864-d8686e12698c?w=400&q=70&fit=crop'),
  ('Study Gear', 'Scientific Calculator for Engineering Exams', '1 unit', 1150, 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=400&q=70&fit=crop'),
  ('Study Gear', 'Laptop Backpack', '25 L', 1299, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=70&fit=crop'),
  ('Study Gear', 'Wired Study Headphones', '1 unit', 899, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=70&fit=crop'),
  ('Bottles & Mugs', 'Plain Ceramic Mug', '350 ml', 249, 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400&q=70&fit=crop'),
  ('Bottles & Mugs', 'Packaged Drinking Water', '1 L', 20, 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&q=70&fit=crop'),
  ('Bottles & Mugs', 'Insulated Steel Bottle', '750 ml', 599, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=70&fit=crop'),
  ('Room Essentials', 'LED Study Desk Lamp', '1 unit', 749, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&q=70&fit=crop'),
  ('Room Essentials', 'Soft Hostel Pillow', '40 x 60 cm', 349, 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=400&q=70&fit=crop')
) AS v(category_name, name, quantity, price, image)
JOIN public.category AS c ON c.name = v.category_name
WHERE NOT EXISTS (
  SELECT 1 FROM public.products AS p WHERE p.name = v.name
);

SELECT c.name AS category, COUNT(p.id) AS products
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;
