# Ferretería El 10

eCommerce de ferretería inspirado en la identidad de barrio, el fútbol argentino y la pasión de Diego Maradona. Incluye catálogo por categorías, búsqueda en tiempo real, paginación, detalle de productos, carrito persistente y gestión de catálogo.

## Sitio en producción

- [Netlify](https://ferreteriael10.netlify.app)
- [Vercel](https://ferreteria-el10.vercel.app)

## Tecnologías

- React 19, Vite y React Router
- Context API para carrito y sesión de Firebase Authentication
- Firebase Authentication y Cloud Firestore
- React-Bootstrap para grillas, paginación, estados de carga y diálogos
- styled-components para la barra de búsqueda
- React Icons y React Helmet Async

## Requisitos

- Node.js 20.19+ o 22.12+
- npm
- Un proyecto Firebase para habilitar registro, inicio de sesión y almacenamiento remoto de productos

## Instalación y ejecución

```bash
npm install
```

Copiá `.env.example` a `.env.local` y completá las credenciales de la aplicación web de Firebase. `.env.local` queda excluido de Git. Luego, en la consola de Firebase:

1. Habilitá **Authentication → Proveedores de acceso → Correo electrónico/contraseña**.
2. Creá una base de datos en **Firestore Database**.
3. Instalá Firebase CLI si todavía no está disponible y publicá las reglas desde la raíz del proyecto:

   ```bash
   npm install --global firebase-tools
   firebase login
   firebase deploy --only firestore:rules --project ferreteria-el10
   ```

   Si usás otro proyecto, reemplazá `ferreteria-el10` por su ID.
4. Para cargar el catálogo de muestra en un proyecto nuevo, creá documentos en la colección `products` a partir de `public/productos.json`. Los documentos usan los campos `name`, `category`, `categoryLabel`, `price`, `description`, `material`, `use`, `emoji`, `tone` y `badge`.

Iniciá el servidor local:

```bash
npm run dev
```

También podés revisar el lint y generar una compilación de producción:

```bash
npm run lint
npm run build
npm run preview
```

## Configuración Firebase

Copiá las variables públicas de configuración del proyecto Firebase a `.env.local`. `API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID` y `APP_ID` son obligatorias; las otras dos variables son opcionales:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

La aplicación lee y modifica los productos de la colección `products` de Firestore. El panel `/admin` y el perfil `/perfil` requieren una sesión iniciada. Las reglas incluidas permiten lectura pública del catálogo y exigen autenticación para crear, editar o borrar productos. Para producción, limitá los permisos de escritura a cuentas administradoras mediante roles o claims.

Si no hay variables Firebase, el catálogo público se sirve desde `public/productos.json` para que la tienda pueda verse en local. La autenticación no se simula: el registro, el inicio de sesión y las rutas privadas `/admin` y `/perfil` requieren configurar Firebase.

## Funcionalidades

- Carrito global con alta, eliminación, modificación de cantidades, vaciado y persistencia local.
- Registro e inicio de sesión con Firebase Authentication.
- Rutas privadas para perfil y panel de gestión.
- CRUD de productos en Firestore, formulario validado y confirmación de borrado.
- Indicadores de carga y errores visibles para operaciones remotas.
- Filtro instantáneo por nombre, categoría o descripción y paginación.
- Metadatos de título y descripción por página, navegación accesible y diseño adaptable.

## Despliegue

Generá los archivos de producción con `npm run build` y publicá el contenido de `dist/` en el proveedor elegido. Configurá allí las mismas variables `VITE_FIREBASE_*` para que funcionen las rutas internas al recargar la página. Netlify toma el fallback SPA de `public/_redirects` y Vercel lo configura en `vercel.json`.

Facundo Peralta Marello
