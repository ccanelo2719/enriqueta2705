# 🧵 Enriqueta — E-commerce de Moda

Tienda online de ropa de dama y niños, desarrollada en React + Vite.

---

## ⚡ Cómo ejecutar

### Requisitos previos
- [Node.js](https://nodejs.org/) versión 18 o superior
- npm (viene incluido con Node.js)
- API Key de Anthropic (para el chatbot) → [console.anthropic.com](https://console.anthropic.com)

### Pasos

```bash
# 1. Entrar a la carpeta del proyecto
cd enriqueta-shop

# 2. Configurar variables de entorno
cp .env.example .env
# Editá el .env y pegá tu API Key de Anthropic

# 3. Instalar dependencias
npm install

# 4. Iniciar el servidor de desarrollo
npm run dev
```

Luego abrí tu navegador en: **http://localhost:5173**

---

## 🏗️ Construir para producción

```bash
npm run build
npm run preview
```

---

## 📁 Estructura del proyecto

```
enriqueta-shop/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx          ← Punto de entrada
    ├── index.css         ← Estilos globales
    ├── App.jsx           ← Componente principal
    └── data/
        └── products.js   ← Catálogo de productos
```

---

## ✨ Funcionalidades incluidas

- 🛍️ **Carrito de compras** con cantidades y totales
- 🔍 **Filtros** por categoría (Damas / Niños)
- ❤️ **Lista de favoritos** (wishlist)
- 💬 **Botón flotante de WhatsApp** con mensaje predefinido
- 🤖 **Chatbot con IA** (Enri) — conoce todo el catálogo y responde consultas
- 📱 **Diseño responsive** para mobile
- 🏷️ **Badges** en productos (Nuevo, Oferta, Top ventas)
- ⭐ **Reseñas y calificaciones**

---

## 🎨 Para personalizar

- **Productos**: editá `src/data/products.js`
- **Colores**: modificá las variables CSS en `src/App.jsx` (sección `:root`)
- **Logo**: cambiá el texto en el componente `<header>` dentro de `App.jsx`
- **WhatsApp**: reemplazá el número en el botón `wa-btn` (buscar `wa.me/`)

---

Hecho con ❤️ para Enriqueta · Córdoba, Argentina
