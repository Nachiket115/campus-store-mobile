SELECT id, name, image FROM public.category ORDER BY id;

SELECT id, name, category_id, quantity, price FROM public.products ORDER BY id;

SELECT id, name, quantity, price
FROM public.products
WHERE category_id = (SELECT id FROM public.category WHERE name = 'Snacks')
ORDER BY id;

SELECT id, name, price
FROM public.products
WHERE name ILIKE '%note%';

SELECT id, name, price
FROM public.products
WHERE price < 100
ORDER BY price ASC;

SELECT id, name, price
FROM public.products
ORDER BY price ASC;

SELECT p.name AS product, p.price, c.name AS category
FROM public.products AS p
JOIN public.category AS c ON p.category_id = c.id
ORDER BY c.name, p.name;

SELECT c.name AS category, COUNT(p.id) AS total_products
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

UPDATE public.products
SET image = 'https://placehold.co/400x400/FFE04A/1E2A4A/png?text=Highlighters'
WHERE name = 'Neon Highlighters'
RETURNING id, name, image;

SELECT id, name, image
FROM public.products
WHERE name IN ('Neon Highlighters', 'Sticky Notes Pad')
ORDER BY id;
