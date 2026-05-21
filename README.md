# E-Commerce Backend

API REST de e-commerce desarrollada con Node.js, Express, MongoDB y WebSockets.

## Instalación

```bash
npm install
npm run dev
```

Servidor en: http://localhost:8080

## Endpoints

### Productos
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/products | Listar con filtros, paginación y orden |
| GET | /api/products/:pid | Obtener por ID |
| POST | /api/products | Crear producto |
| PUT | /api/products/:pid | Actualizar producto |
| DELETE | /api/products/:pid | Eliminar producto |

### Carritos
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | /api/carts | Crear carrito |
| GET | /api/carts/:cid | Ver carrito (con populate) |
| POST | /api/carts/:cid/products/:pid | Agregar producto |
| DELETE | /api/carts/:cid/products/:pid | Eliminar producto |
| PUT | /api/carts/:cid | Reemplazar productos |
| PUT | /api/carts/:cid/products/:pid | Actualizar cantidad |
| DELETE | /api/carts/:cid | Vaciar carrito |

### Vistas
| Ruta | Descripción |
|------|-------------|
| / | Home |
| /products | Listado con paginación |
| /products/:pid | Detalle de producto |
| /products/create | Formulario tiempo real |
| /carts/:cid | Vista del carrito |

## Stack
- Node.js + Express
- MongoDB + Mongoose + mongoose-paginate-v2
- Handlebars (vistas)
- Socket.io (WebSockets)
- Multer (uploads)
- FileSystem (persistencia alternativa)
