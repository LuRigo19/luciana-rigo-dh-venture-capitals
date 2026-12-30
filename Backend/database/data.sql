USE dh_venture_capitals;

INSERT INTO categories (name, description) VALUES
  ('Logística', 'Contenedores, pallets y soluciones de almacenaje'),
  ('Hardware', 'Lectores, terminales y equipamiento operativo'),
  ('Insumos', 'Etiquetas, embalajes y materiales descartables')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO colors (name) VALUES
  ('Negro'),
  ('Naranja'),
  ('Gris'),
  ('Blanco')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO products (sku, name, description, image_url, price, stock, rating, reviews_count, category_id)
SELECT 'DH-VC-001', 'Kit Contenedor Logístico Reforzado',
       'Contenedor apilable de alta resistencia para almacenamiento y traslado B2B.',
       '/images/products/contenedor.jpg', 45000.00, 12, 4.8, 24, id
FROM categories WHERE name = 'Logística'
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO products (sku, name, description, image_url, price, stock, rating, reviews_count, category_id)
SELECT 'DH-VC-002', 'Lector de Códigos Industrial Wireless',
       'Escáner inalámbrico de largo alcance para depósitos y control de inventario.',
       '/images/products/lector.jpg', 82000.00, 7, 4.9, 11, id
FROM categories WHERE name = 'Hardware'
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO products (sku, name, description, image_url, price, stock, rating, reviews_count, category_id)
SELECT 'DH-VC-003', 'Pack Etiquetas Térmicas Alta Adherencia',
       'Rollo de etiquetas térmicas resistentes a humedad y fricción para envíos.',
       '/images/products/etiquetas.jpg', 19500.00, 25, 4.7, 18, id
FROM categories WHERE name = 'Insumos'
ON DUPLICATE KEY UPDATE name = VALUES(name);
UPDATE products
SET image = 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80'
WHERE id = 1;

UPDATE products
SET image = 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=800&q=80'
WHERE id = 2;

UPDATE products
SET image = 'https://images.unsplash.com/photo-1607166452427-7e4477079cb9?auto=format&fit=crop&w=800&q=80'
WHERE id = 3;
