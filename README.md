# Area Natural Protegida Eca do Queiros

Sitio web: [https://anp-ecadoqueiros.github.io/sitioweb/](https://anp-ecadoqueiros.github.io/sitioweb/)

## Descripcion general

Este proyecto es una plataforma digital para el Area Natural Protegida Eca do Queiros, disenada para informar a visitantes y facilitar la administracion de contenido del sitio. Incluye secciones publicas, catalogos de servicios, productos de vivero y cafeteria, anuncios, actividades, historia/testimonios y mantenimiento.

El contenido editable se guarda con Supabase, incluyendo texto, imagenes y productos administrables.

## Secciones del sitio web

- **Conocenos**: Presentacion del area, su proposito, acceso a servicios y enlaces principales.
- **Anuncios/Novedades**: Avisos y actualizaciones importantes del parque.
- **Eventos/Actividades**: Actividades comunitarias, talleres y eventos disponibles.
- **Servicios**: Vista general de Ecobloque, Lombricomposta, Salon de usos multiples, Vivero y Cafeteria.
- **Vivero**: Catalogo de plantas, arboles y otros productos administrables.
- **Cafeteria**: Catalogo de bebidas y comida con disponibilidad administrable.
- **Historia/Testimonios**: Secciones narrativas con imagenes, historia y testimonios editables.
- **Mantenimiento**: Informacion sobre cuidado del parque y tareas de mantenimiento.

## Administracion y persistencia

El sitio usa Supabase para:

- Autenticacion de administradores.
- Persistencia de contenido editable.
- Almacenamiento de imagenes en Supabase Storage.
- Catalogos de productos, categorias y subcategorias.

Las variables locales se configuran en `.env.local`:

```env
VITE_SUPABASE_URL=TU_PROJECT_URL
VITE_SUPABASE_ANON_KEY=TU_ANON_PUBLIC_KEY
```

## Tecnologias utilizadas

- Vite
- TypeScript
- React
- React Router
- Supabase
- shadcn-ui
- Tailwind CSS

## Desarrollo

Para ejecutar el proyecto localmente:

```sh
git clone https://github.com/ANP-EcaDoQueiros/sitioweb.git
cd sitioweb
npm install
npm run dev
```

El sitio local queda disponible normalmente en:

```txt
http://localhost:8080/sitioweb/
```

Para generar una build de produccion:

```sh
npm run build
```

## Despliegue

El despliegue se realiza con GitHub Actions hacia GitHub Pages. El proyecto esta configurado con base path:

```txt
/sitioweb/
```

## Licencia

Este proyecto es de codigo abierto y esta disponible bajo la Licencia MIT.
