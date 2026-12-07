INSERT INTO public.category (name, image)
VALUES ('Schema Test', 'https://placehold.co/300x300/png?text=Test')
RETURNING id, name, created_at;

INSERT INTO public.products (name, category_id, quantity, price, image)
VALUES (
  'Valid Test Item',
  (SELECT id FROM public.category WHERE name = 'Schema Test'),
  '1 unit',
  10,
  'https://placehold.co/300x300/png?text=Test'
)
RETURNING id, category_id, price, stock, is_available;

INSERT INTO public.products (name, category_id, quantity, price, image)
VALUES (
  'Negative Price Item',
  (SELECT id FROM public.category WHERE name = 'Schema Test'),
  '1 unit',
  -5,
  'https://placehold.co/300x300/png?text=Test'
);

INSERT INTO public.products (name, category_id, quantity, price, image)
VALUES ('Orphan Item', 999999, '1 unit', 10, 'https://placehold.co/300x300/png?text=Test');

INSERT INTO public.products (name, category_id, quantity, price, image)
VALUES (
  NULL,
  (SELECT id FROM public.category WHERE name = 'Schema Test'),
  '1 unit',
  10,
  'https://placehold.co/300x300/png?text=Test'
);

INSERT INTO public.category (name, image)
VALUES ('Schema Test', 'https://placehold.co/300x300/png?text=Duplicate');

DELETE FROM public.category WHERE name = 'Schema Test';

DELETE FROM public.products WHERE name = 'Valid Test Item';
DELETE FROM public.category WHERE name = 'Schema Test';

SELECT
  (SELECT COUNT(*) FROM public.category) AS categories,
  (SELECT COUNT(*) FROM public.products) AS products;
