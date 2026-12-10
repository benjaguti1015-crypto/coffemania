-- Coffemania · carga inicial del catálogo (15 productos)
-- Pegar en Supabase → SQL Editor DESPUÉS de 0001_init.sql. Se puede re-ejecutar.
-- Las fotos se sirven desde la web (/public/productos); las nuevas que subas en /admin van a Storage.

begin;

insert into public.categories (slug, nombre, orden) values
  ('flores-eternas', 'Ramos flores eternas', 1),
  ('flores-naturales', 'Ramos flores naturales', 2),
  ('box', 'Box y cajitas', 3),
  ('desayunos', 'Desayunos', 4),
  ('detalles', 'Detalles', 5)
on conflict (slug) do update set nombre = excluded.nombre, orden = excluded.orden;

insert into public.products (slug, nombre, categoria_id, precio, para, incluye, opciones, nota, destacado, orden, activo) values
  ('ramo-rosas-jabon-grande', 'Ramo rosas de jabón grande', (select id from public.categories where slug = 'flores-eternas'), 32990, null, array['50 rosas eternas de jabón', 'Corazón de chocolates Ferrero', 'Corona', 'Base para que el ramo quede de pie', 'Tarjeta']::text[], array['Colores a elección']::text[], 'Puede agregar globo burbuja por $3.000 o cinta.', true, 1, true),
  ('ramo-rosas-jabon-mediano', 'Ramo rosas de jabón mediano', (select id from public.categories where slug = 'flores-eternas'), 14990, null, array['19 rosas eternas de jabón', 'Cinta', 'Alguna imagen', 'Decoración']::text[], array['Colores a elección']::text[], 'Puede agregar globo burbuja por $3.000.', false, 2, true),
  ('ramo-3-flores', 'Ramo 3 flores', (select id from public.categories where slug = 'flores-naturales'), 14990, null, array['2 rosas y 1 girasol, o 3 rosas', 'Decoración acorde', 'Tarjeta de dedicatoria']::text[], array['Cualquier combinación']::text[], 'Puedes agregar bombones en cápsulas.', false, 3, true),
  ('ramo-viral-tiktok-alitas', 'Ramo viral TikTok con alitas', (select id from public.categories where slug = 'flores-naturales'), 31490, null, array['Ramo con alas de mariposa', 'Ramo orgánico de 8 flores (rosas, girasoles, gerberas o lilium)', 'Decoración', 'Tarjeta de dedicatoria']::text[], array['Tipo de flores: rosas, girasoles, gerberas o lilium']::text[], 'Si tienes alguna idea para agregar estas alitas, contáctanos.', true, 4, true),
  ('ramo-10-rosas', 'Ramo 10 rosas', (select id from public.categories where slug = 'flores-naturales'), 32990, null, array['10 rosas de cualquier color disponible', 'Ilusión blanca', 'Mariposa', 'Tarjeta de dedicatoria']::text[], array['Color de rosas']::text[], 'Agrega chocolate, corona o peluche.', false, 5, true),
  ('cajita-corazon-bombones', 'Cajita corazón con bombones', (select id from public.categories where slug = 'flores-naturales'), 31990, null, array['Caja de corazón con bombones', 'Flores naturales', 'Tarjeta']::text[], '{}'::text[], null, false, 6, true),
  ('cajita-love-con-luz', 'Cajita Love con luz', (select id from public.categories where slug = 'box'), 31990, null, array['Caja love con vitrina transparente y letras LOVE', '20 rosas con pétalos a base de jabón', '8 bombones Ferrero', 'Luces de hada']::text[], '{}'::text[], null, true, 7, true),
  ('cajita-joyero-bombones', 'Cajita joyero con bombones', (select id from public.categories where slug = 'box'), 27990, null, array['Caja con joyero', '15 rosas', '7 bombones Ferrero', 'Mariposas', 'Topper', 'Luz de hada', 'Tarjeta']::text[], '{}'::text[], null, false, 8, true),
  ('ramo-corazones-chocolates', 'Ramo de corazones con chocolates', (select id from public.categories where slug = 'box'), 28990, null, array['6 globos foil', 'Costa Rama', 'Kit Kat XL', 'Trencito 80 g', '2 Sahnenuss', 'Peluche mediano', 'Decoración acorde y tarjeta']::text[], '{}'::text[], null, true, 9, true),
  ('ancheta-personalizada', 'Ancheta personalizada', (select id from public.categories where slug = 'box'), 11990, 'Hombre / Mujer', array['5 rosas eternas o peluche', 'Bombones', '2 fotografías', '1 globo burbuja', 'Tarjeta de dedicatoria']::text[], array['Rosas eternas o peluche']::text[], null, false, 10, true),
  ('desayuno-aerostatico', 'Desayuno aerostático', (select id from public.categories where slug = 'desayunos'), 21990, 'Hombre / Mujer / Niño', array['1 café', '1 sándwich a elección', '1 jugo en botella', '1 yogurt con granola o cereal', '1 trozo de torta a elección', '1 muffin con chips', 'Globo burbuja personalizado', 'Bandeja con decoración de globo aerostático', 'Tarjeta de dedicatoria']::text[], array['Sándwich a elección', 'Torta a elección']::text[], null, true, 11, true),
  ('desayuno-floral-reina', 'Desayuno floral para la reina', (select id from public.categories where slug = 'desayunos'), 28990, null, array['1 café', '1 tartaleta o pie de limón', '1 sándwich a elección', '1 jugo en botella', '1 mix de galletas', '1 mix de frutas en vaso', '1 yogurt con cereal o granola', '1 bombón', 'Arreglo floral mixto', 'Bandeja con decoración', 'Globo foil de corazón', 'Tarjeta de dedicatoria']::text[], array['Sándwich a elección', 'Tartaleta o pie de limón']::text[], null, false, 12, true),
  ('desayuno-para-2', 'Desayuno para 2', (select id from public.categories where slug = 'desayunos'), 25990, 'Hombre / Mujer', array['2 cafés', '2 sándwich a elección', '2 jugos en botella', '1 mix de picoteo salado', '2 muffins con chips', 'Bombón', 'Bandeja con decoración según temática', 'Globo burbuja', 'Tarjeta de dedicatoria']::text[], array['Sándwich a elección', 'Temática de la decoración']::text[], null, false, 13, true),
  ('cajita-14-febrero', 'Cajita 14 de febrero', (select id from public.categories where slug = 'desayunos'), 19990, 'Hombre / Mujer', array['Caja 14 de febrero', '1 café', '1 jugo', '1 sándwich', '1 mix jamón queso', '1 yogurt con cereal o muffin', '1 chocolate', '1 globo', '1 foto', 'Tarjeta']::text[], '{}'::text[], null, false, 14, true),
  ('detalle-simple', 'Detalle simple', (select id from public.categories where slug = 'detalles'), 9990, 'Hombre / Mujer / Niño', array['1 flor real o peluche', '3 bombones', 'Taza temática (no personalizada)', 'Globo de corazón', 'Bolsa o cajita con frase']::text[], array['Flor real o peluche']::text[], 'Algo sencillo para cualquier ocasión.', false, 15, true)
on conflict (slug) do update set
  nombre = excluded.nombre, categoria_id = excluded.categoria_id, precio = excluded.precio, para = excluded.para,
  incluye = excluded.incluye, opciones = excluded.opciones, nota = excluded.nota,
  destacado = excluded.destacado, orden = excluded.orden;

-- Fotos: se reemplazan solo las que vienen de la web (path null)
delete from public.product_images
  where path is null and product_id in (select id from public.products where slug in ('ramo-rosas-jabon-grande', 'ramo-rosas-jabon-mediano', 'ramo-3-flores', 'ramo-viral-tiktok-alitas', 'ramo-10-rosas', 'cajita-corazon-bombones', 'cajita-love-con-luz', 'cajita-joyero-bombones', 'ramo-corazones-chocolates', 'ancheta-personalizada', 'desayuno-aerostatico', 'desayuno-floral-reina', 'desayuno-para-2', 'cajita-14-febrero', 'detalle-simple'));

insert into public.product_images (product_id, url, orden) values
  ((select id from public.products where slug = 'ramo-rosas-jabon-grande'), '/productos/ramo-rosas-jabon-grande.webp', 0),
  ((select id from public.products where slug = 'ramo-rosas-jabon-grande'), '/productos/ramo-rosas-jabon-grande-2.webp', 1),
  ((select id from public.products where slug = 'ramo-rosas-jabon-grande'), '/productos/ramo-rosas-jabon-grande-3.webp', 2),
  ((select id from public.products where slug = 'ramo-rosas-jabon-mediano'), '/productos/ramo-rosas-jabon-mediano.webp', 0),
  ((select id from public.products where slug = 'ramo-rosas-jabon-mediano'), '/productos/ramo-rosas-jabon-mediano-2.webp', 1),
  ((select id from public.products where slug = 'ramo-rosas-jabon-mediano'), '/productos/ramo-rosas-jabon-mediano-3.webp', 2),
  ((select id from public.products where slug = 'ramo-rosas-jabon-mediano'), '/productos/ramo-rosas-jabon-mediano-4.webp', 3),
  ((select id from public.products where slug = 'ramo-3-flores'), '/productos/ramo-3-flores.webp', 0),
  ((select id from public.products where slug = 'ramo-3-flores'), '/productos/ramo-3-flores-2.webp', 1),
  ((select id from public.products where slug = 'ramo-3-flores'), '/productos/ramo-3-flores-3.webp', 2),
  ((select id from public.products where slug = 'ramo-3-flores'), '/productos/ramo-3-flores-4.webp', 3),
  ((select id from public.products where slug = 'ramo-viral-tiktok-alitas'), '/productos/ramo-viral-tiktok-alitas.webp', 0),
  ((select id from public.products where slug = 'ramo-viral-tiktok-alitas'), '/productos/ramo-viral-tiktok-alitas-2.webp', 1),
  ((select id from public.products where slug = 'ramo-viral-tiktok-alitas'), '/productos/ramo-viral-tiktok-alitas-3.webp', 2),
  ((select id from public.products where slug = 'ramo-10-rosas'), '/productos/ramo-10-rosas.webp', 0),
  ((select id from public.products where slug = 'ramo-10-rosas'), '/productos/ramo-10-rosas-2.webp', 1),
  ((select id from public.products where slug = 'ramo-10-rosas'), '/productos/ramo-10-rosas-3.webp', 2),
  ((select id from public.products where slug = 'cajita-corazon-bombones'), '/productos/cajita-corazon-bombones.webp', 0),
  ((select id from public.products where slug = 'cajita-corazon-bombones'), '/productos/cajita-corazon-bombones-2.webp', 1),
  ((select id from public.products where slug = 'cajita-corazon-bombones'), '/productos/cajita-corazon-bombones-3.webp', 2),
  ((select id from public.products where slug = 'cajita-love-con-luz'), '/productos/cajita-love-con-luz.webp', 0),
  ((select id from public.products where slug = 'cajita-love-con-luz'), '/productos/cajita-love-con-luz-2.webp', 1),
  ((select id from public.products where slug = 'cajita-joyero-bombones'), '/productos/cajita-joyero-bombones.webp', 0),
  ((select id from public.products where slug = 'cajita-joyero-bombones'), '/productos/cajita-joyero-bombones-2.webp', 1),
  ((select id from public.products where slug = 'cajita-joyero-bombones'), '/productos/cajita-joyero-bombones-3.webp', 2),
  ((select id from public.products where slug = 'ramo-corazones-chocolates'), '/productos/ramo-corazones-chocolates.webp', 0),
  ((select id from public.products where slug = 'ramo-corazones-chocolates'), '/productos/ramo-corazones-chocolates-2.webp', 1),
  ((select id from public.products where slug = 'ramo-corazones-chocolates'), '/productos/ramo-corazones-chocolates-3.webp', 2),
  ((select id from public.products where slug = 'ramo-corazones-chocolates'), '/productos/ramo-corazones-chocolates-4.webp', 3),
  ((select id from public.products where slug = 'ancheta-personalizada'), '/productos/ancheta-personalizada.webp', 0),
  ((select id from public.products where slug = 'ancheta-personalizada'), '/productos/ancheta-personalizada-2.webp', 1),
  ((select id from public.products where slug = 'ancheta-personalizada'), '/productos/ancheta-personalizada-3.webp', 2),
  ((select id from public.products where slug = 'desayuno-aerostatico'), '/productos/desayuno-aerostatico.webp', 0),
  ((select id from public.products where slug = 'desayuno-aerostatico'), '/productos/desayuno-aerostatico-2.webp', 1),
  ((select id from public.products where slug = 'desayuno-aerostatico'), '/productos/desayuno-aerostatico-3.webp', 2),
  ((select id from public.products where slug = 'desayuno-floral-reina'), '/productos/desayuno-floral-reina.webp', 0),
  ((select id from public.products where slug = 'desayuno-floral-reina'), '/productos/desayuno-floral-reina-2.webp', 1),
  ((select id from public.products where slug = 'desayuno-para-2'), '/productos/desayuno-para-2.webp', 0),
  ((select id from public.products where slug = 'desayuno-para-2'), '/productos/desayuno-para-2-2.webp', 1),
  ((select id from public.products where slug = 'cajita-14-febrero'), '/productos/cajita-14-febrero.webp', 0),
  ((select id from public.products where slug = 'cajita-14-febrero'), '/productos/cajita-14-febrero-2.webp', 1),
  ((select id from public.products where slug = 'cajita-14-febrero'), '/productos/cajita-14-febrero-3.webp', 2),
  ((select id from public.products where slug = 'detalle-simple'), '/productos/detalle-simple.webp', 0),
  ((select id from public.products where slug = 'detalle-simple'), '/productos/detalle-simple-2.webp', 1),
  ((select id from public.products where slug = 'detalle-simple'), '/productos/detalle-simple-3.webp', 2);

commit;

select (select count(*) from public.categories) as categorias, (select count(*) from public.products) as productos, (select count(*) from public.product_images) as fotos;
