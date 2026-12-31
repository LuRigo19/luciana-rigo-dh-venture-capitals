# DH Venture Capitals — E-commerce de Logística e Insumos B2B

## Descripción del proyecto
DH Venture Capitals es una plataforma de comercio electrónico orientada a la venta de insumos de embalaje, empaque y soluciones logísticas para empresas, depósitos, emprendimientos y operaciones B2B.

## Oferta de productos
- Cajas de cartón corrugado reforzado de distintas medidas.
- Film stretch industrial y materiales de paletizado.
- Cintas de embalar, etiquetas y consumibles de despacho.

## Público objetivo
Pequeñas y medianas empresas (PyMEs), comercios online (e-commerce) y centros de distribución que necesitan abastecerse rápido, con precios claros por volumen y gestión ágil de pedidos.

## Sobre mí
Soy Luciana Paola Rigo, docente y estudiante de Desarrollo Web Full Stack en Digital House. Me interesa crear aplicaciones web funcionales, claras y centradas en la experiencia de usuario, combinando organización de proyectos, lógica de programación y diseño de interfaces.

## Referentes del mercado
- **Mercado Libre** — Elegido por su flujo ágil de búsqueda, filtrado por categorías y claridad en el proceso de compra y envío.
- **Uline** — Referente internacional en insumos industriales y de embalaje B2B; se toma inspiración de su catálogo organizado por SKU y especificaciones técnicas.
- **Grainger** — Destacado por su enfoque corporativo, fichas de producto detalladas y experiencia orientada a compras recurrentes de empresas.
- **Tiendanube** — Inspiración en estética moderna, simplicidad visual en el checkout y adaptación responsive para distintos dispositivos.
- **Expreso Carena** — Referente por la forma de presentar combos mayoristas y soluciones adaptadas al mercado argentino.

## Wireframes
Los bocetos de las principales secciones del sitio (Home, Detalle de producto, Carrito de compras, Registro y Login) se encuentran en la carpeta `/wireframes`.

## Tablero de trabajo
El seguimiento de tareas del proyecto (To Do, In Progress y Done) se gestiona en GitHub Projects:
- Tablero DH Venture Capitals — Sprint 2 *(reemplazar con el enlace real si tenés la URL a mano)*

---

## Tecnologías implementadas
- **Frontend:** React + Vite + Tailwind CSS + Lucide Icons
- **Backend:** Node.js + Express
- **Base de datos:** MySQL + Sequelize (ORM)

## Cómo ejecutar el proyecto localmente

### 1. Base de datos
Ejecutar los scripts ubicados en `Backend/database/`:
1. `structure.sql` (crea la base y las tablas)
2. `data.sql` (carga los datos iniciales)

### 2. Backend
```bash
cd Backend
npm install
# Crear archivo .env basado en las variables de entorno de conexión a MySQL
npm start
