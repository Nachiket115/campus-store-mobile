DELETE FROM public.products
WHERE name IN ('Cart Test Notebook', 'Cart Test Pen', 'Cart Test Folder', 'Cart Test Eraser');

INSERT INTO public.products (name, category_id, quantity, price, image)
SELECT v.name, c.id, v.quantity, v.price, v.image
FROM (VALUES
  ('Stationery', 'Cart Test Notebook', '100 pages', 50, 'https://placehold.co/400x400/png?text=Notebook+A'),
  ('Stationery', 'Cart Test Notebook', '200 pages', 50, 'https://placehold.co/400x400/png?text=Notebook+B'),
  ('Stationery', 'Cart Test Pen', '1 unit', 30, 'https://placehold.co/400x400/png?text=Pen'),
  ('Study Gear', 'Cart Test Folder', '1 unit', 80, 'https://placehold.co/400x400/png?text=Folder'),
  ('Study Gear', 'Cart Test Eraser', 'Pack of 2', 25, 'https://placehold.co/400x400/png?text=Eraser')
) AS v(category_name, name, quantity, price, image)
JOIN public.category AS c ON c.name = v.category_name;

SELECT id, name, category_id, quantity, price
FROM public.products
WHERE name LIKE 'Cart Test %'
ORDER BY id;
