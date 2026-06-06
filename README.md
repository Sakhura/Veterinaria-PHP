# 🐾 VetSystem Pro
**Sistema de Registro de Atenciones Veterinarias**  
Actividad Evaluativa EPE2 · Desarrollo Web · IPCHILE Online

---

## Tabla de contenidos

1. [Estructura del proyecto](#1-estructura-del-proyecto)
2. [Requisitos previos](#2-requisitos-previos)
3. [Paso a paso: instalación y configuración](#3-paso-a-paso-instalación-y-configuración)
   - 3.1 Instalar XAMPP
   - 3.2 Copiar el proyecto
   - 3.3 Iniciar servicios
   - 3.4 Crear la base de datos
   - 3.5 Importar el esquema SQL
   - 3.6 Verificar la configuración PHP
   - 3.7 Abrir la aplicación
4. [Modelo de datos](#4-modelo-de-datos)
5. [Endpoints de la API PHP](#5-endpoints-de-la-api-php)
6. [Funcionalidades de la aplicación](#6-funcionalidades-de-la-aplicación)
7. [Solución de problemas frecuentes](#7-solución-de-problemas-frecuentes)
8. [Stack tecnológico](#8-stack-tecnológico)

---

## 1. Estructura del proyecto

```
vetsystem/
│
├── index.html              ← Interfaz principal (SPA)
│
├── css/
│   └── styles.css          ← Estilos completos (paleta, componentes, responsive)
│
├── js/
│   └── app.js              ← Lógica frontend (módulos: API, Estado, UI, CRUD)
│
├── php/
│   ├── config.php          ← Constantes de conexión a MySQL
│   └── api.php             ← API REST (GET / POST / PUT / DELETE)
│
├── sql/
│   └── veterinaria.sql     ← Esquema completo + datos de prueba
│
└── README.md               ← Este archivo
```

---

## 2. Requisitos previos

| Herramienta | Versión mínima | Descarga |
|-------------|---------------|----------|
| **XAMPP** | 8.0+ | https://www.apachefriends.org/es/index.html |
| **Navegador** | Chrome 90+ / Firefox 88+ / Edge 90+ | — |
| **Sistema operativo** | Windows 10/11, macOS 12+, Ubuntu 20.04+ | — |

> **Nota:** No se requiere Node.js, npm ni ningún framework adicional.  
> Todo funciona con el servidor Apache y MySQL incluidos en XAMPP.

---

## 3. Paso a paso: instalación y configuración

### Paso 3.1 — Instalar XAMPP

1. Descarga el instalador desde https://www.apachefriends.org/es/index.html  
   Elige la versión para tu sistema operativo (Windows recomendado para este proyecto).

2. Ejecuta el instalador con privilegios de administrador.

3. En la pantalla de componentes, asegúrate de que estén marcados:
   - ✅ **Apache**
   - ✅ **MySQL**
   - ✅ **PHP**
   - ✅ **phpMyAdmin**

4. Completa la instalación con la ruta por defecto:  
   - Windows: `C:\xampp\`  
   - macOS: `/Applications/XAMPP/`  
   - Linux: `/opt/lampp/`

---

### Paso 3.2 — Copiar el proyecto

1. Localiza la carpeta **htdocs** dentro de tu instalación de XAMPP:

   | Sistema | Ruta |
   |---------|------|
   | Windows | `C:\xampp\htdocs\` |
   | macOS | `/Applications/XAMPP/htdocs/` |
   | Linux | `/opt/lampp/htdocs/` |

2. Copia la carpeta completa `vetsystem/` dentro de `htdocs/`.  
   El resultado debe quedar así:

   ```
   C:\xampp\htdocs\vetsystem\
   ├── index.html
   ├── css\
   ├── js\
   ├── php\
   └── sql\
   ```

> ⚠️ El nombre de la carpeta importa. Si la llamas de otra forma,  
> deberás acceder por esa URL (ej. `http://localhost/mi_carpeta/`).

---

### Paso 3.3 — Iniciar los servicios de XAMPP

1. Abre el **Panel de Control de XAMPP**.

2. Haz clic en **Start** para los servicios:
   - **Apache** → debe mostrar el puerto `80` (y `443`)
   - **MySQL** → debe mostrar el puerto `3306`

   Ambos deben quedar con fondo **verde** en el panel.

3. Si el puerto 80 está ocupado (por IIS o Skype):
   - Abre `C:\xampp\apache\conf\httpd.conf`
   - Busca `Listen 80` y cambia a `Listen 8080`
   - Reinicia Apache
   - Accederás por `http://localhost:8080/vetsystem/`

---

### Paso 3.4 — Crear la base de datos en phpMyAdmin

1. Con XAMPP iniciado, abre tu navegador y ve a:
   ```
   http://localhost/phpmyadmin
   ```

2. En el panel izquierdo, haz clic en **Nueva** (o "New").

3. En el campo **"Nombre de la base de datos"** escribe:
   ```
   veterinaria_db
   ```

4. En el selector de **cotejamiento** (collation), elige:
   ```
   utf8mb4_spanish_ci
   ```

5. Haz clic en **Crear**.

   La base de datos aparecerá en el panel izquierdo.

---

### Paso 3.5 — Importar el esquema SQL

1. En phpMyAdmin, haz clic en la base de datos **`veterinaria_db`** que acabas de crear.

2. En el menú superior, haz clic en la pestaña **Importar**.

3. Haz clic en **"Seleccionar archivo"** y navega hasta:
   ```
   C:\xampp\htdocs\vetsystem\sql\veterinaria.sql
   ```

4. Verifica que el formato sea **SQL** (se detecta automáticamente).

5. Haz clic en **Importar** (botón al pie de la página).

6. Si la importación fue exitosa, verás el mensaje:
   ```
   Importación finalizada correctamente. Se ejecutaron X consultas.
   ```

7. En el panel izquierdo verás las tablas creadas:
   ```
   atenciones
   actividades_clinicas
   destino_paciente
   especialidades
   pacientes
   propietarios
   veterinarios
   ```

---

### Paso 3.6 — Verificar la configuración PHP

Abre el archivo `php/config.php` con cualquier editor de texto (Bloc de notas, VS Code, etc.):

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');       // ← usuario por defecto de XAMPP
define('DB_PASS', '');           // ← contraseña vacía por defecto en XAMPP
define('DB_NAME', 'veterinaria_db');
define('DB_PORT', 3306);
define('DB_CHARSET', 'utf8mb4');
```

> **Instalación estándar de XAMPP:** no se necesita cambiar nada.  
>
> **Si cambiaste la contraseña de MySQL** o usas un usuario distinto,  
> actualiza `DB_USER` y `DB_PASS` con tus credenciales.

---

### Paso 3.7 — Abrir la aplicación

1. Abre tu navegador y escribe:
   ```
   http://localhost/vetsystem/
   ```

2. La aplicación cargará automáticamente con:
   - **9 atenciones de ejemplo** en la tabla
   - **Estadísticas** actualizadas en las tarjetas superiores
   - **Filtros** listos para usar

3. ✅ ¡La instalación está completa!

---

## 4. Modelo de datos

```
┌──────────────┐     ┌──────────────┐
│ propietarios │     │ veterinarios │
│──────────────│     │──────────────│
│ id (PK)      │     │ id (PK)      │
│ nombre       │     │ nombre       │
│ apellido     │     │ apellido     │
│ telefono     │     │ especialidad │
│ email        │     │ activo       │
└──────┬───────┘     └──────┬───────┘
       │                    │
       │ 1:N                │ 1:N
       ▼                    │
┌──────────────┐            │
│  pacientes   │            │
│──────────────│            │
│ id (PK)      │            │
│ nombre_mascota│           │
│ especie (ENUM)│           │
│ raza         │            │
│ edad         │            │
│ id_propietario (FK) ──────┘
└──────┬───────┘
       │
       │ 1:N
       ▼
┌──────────────────────────────────────────────────────────┐
│                       atenciones  ← ENTIDAD CONSOLIDADORA │
│──────────────────────────────────────────────────────────│
│ id (PK)                                                   │
│ fecha_ingreso                                             │
│ fecha_alta (nullable)                                     │
│ diagnostico                                               │
│ id_paciente     (FK) → pacientes                         │
│ id_veterinario  (FK) → veterinarios                      │
│ id_especialidad (FK) → especialidades                    │
│ id_actividad    (FK) → actividades_clinicas              │
│ id_destino      (FK) → destino_paciente                  │
└──────────────────────────────────────────────────────────┘
       │           │           │            │
       ▼           ▼           ▼            ▼
┌───────────┐ ┌──────────┐ ┌───────────┐ ┌──────────────────┐
│especiali- │ │activida- │ │  destino  │ │  (ya vinculado   │
│  dades    │ │des_clin. │ │ _paciente │ │  arriba)         │
└───────────┘ └──────────┘ └───────────┘ └──────────────────┘
```

---

## 5. Endpoints de la API PHP

### Base URL: `php/api.php`

| Método | Parámetro | Descripción | Cuerpo |
|--------|-----------|-------------|--------|
| `GET` | `?action=atenciones` | Lista todas las atenciones (JOIN completo) | — |
| `GET` | `?action=pacientes` | Lista mascotas con propietario | — |
| `GET` | `?action=veterinarios` | Lista veterinarios activos | — |
| `GET` | `?action=especialidades` | Lista especialidades | — |
| `GET` | `?action=actividades` | Lista actividades clínicas | — |
| `GET` | `?action=destinos` | Lista destinos de paciente | — |
| `POST` | — | Crear nueva atención | JSON con campos requeridos |
| `PUT` | `?id={n}` | Actualizar atención existente | JSON con campos a modificar |
| `DELETE` | `?id={n}` | Eliminar atención | — |

### Ejemplo de cuerpo POST/PUT:
```json
{
  "id_paciente":     3,
  "id_veterinario":  1,
  "id_especialidad": 2,
  "id_actividad":    4,
  "id_destino":      1,
  "fecha_ingreso":   "2024-03-15",
  "fecha_alta":      "2024-03-17",
  "diagnostico":     "Fractura de tibia derecha"
}
```

### Respuesta exitosa:
```json
{ "success": true, "data": [...] }
```

### Respuesta de error:
```json
{ "error": "Descripción del error" }
```

---

## 6. Funcionalidades de la aplicación

### CRUD completo
| Operación | Descripción |
|-----------|-------------|
| **Crear** | Botón "Nueva Atención" → formulario modal con validación en tiempo real |
| **Leer** | Tabla principal con todos los datos relacionados (JOIN en servidor) |
| **Actualizar** | Botón ✏ en cada fila → misma modal precargada con los datos actuales |
| **Eliminar** | Botón 🗑 → modal de confirmación antes de ejecutar el DELETE |

### Filtros y búsqueda
- **Búsqueda libre:** filtra por nombre de mascota, propietario, veterinario, especialidad, actividad, diagnóstico y destino.
- **Filtro por especie:** perro, gato, ave, reptil, conejo, hámster.
- **Filtro por fecha de ingreso:** selección por calendario.
- **Botón Limpiar:** restaura todos los filtros de una sola vez.

### Funciones adicionales
- **Exportar CSV:** descarga la tabla filtrada como archivo `.csv` compatible con Excel (con BOM UTF-8).
- **Estadísticas en tiempo real:** total de atenciones, pacientes únicos, veterinarios activos y hospitalizados.
- **Reloj en tiempo real** en la cabecera.
- **Autocompletado:** al seleccionar una mascota, se muestra automáticamente la especie y el propietario.
- **Diseño responsive:** funciona en pantallas desde 320px hasta 4K.
- **Accesibilidad:** roles ARIA, navegación por teclado, cierre de modales con Escape.

---

## 7. Solución de problemas frecuentes

### ❌ "Error al cargar atenciones" al abrir la app

**Causas posibles:**
1. Apache o MySQL no están iniciados → abre XAMPP y haz clic en **Start**.
2. La carpeta no está en `htdocs/` → verifica la ruta `C:\xampp\htdocs\vetsystem\`.
3. La base de datos no fue creada o importada → repite los pasos 3.4 y 3.5.

---

### ❌ phpMyAdmin muestra "Acceso denegado para el usuario 'root'@'localhost'"

Abre `php/config.php` y asegúrate de que `DB_PASS` coincida con la contraseña que configuraste en MySQL.  
En XAMPP por defecto: `define('DB_PASS', '');` (vacío).

---

### ❌ La tabla se ve pero los botones Guardar/Eliminar no hacen nada

Abre la consola del navegador (F12 → Console). Si hay errores de tipo:
- `Failed to fetch` → Apache no está corriendo.
- `404 Not Found` → la carpeta `php/` no está en la ruta correcta.
- `500 Internal Server Error` → error en PHP; revisa que la extensión `mysqli` esté habilitada en `php.ini`.

Para activar `mysqli` en XAMPP:
1. Abre `C:\xampp\php\php.ini`.
2. Busca `;extension=mysqli` y elimina el `;` al inicio.
3. Reinicia Apache desde el panel de XAMPP.

---

### ❌ El CSV exportado muestra caracteres extraños (tildes rotas) en Excel

El archivo incluye BOM UTF-8 automáticamente. Si aún así hay problemas:
1. En Excel: pestaña **Datos** → **Obtener datos externos** → **Desde texto/CSV**.
2. Selecciona el archivo.
3. En el asistente, elige codificación **65001 (UTF-8)**.

---

### ❌ Puerto 80 ocupado

En el Panel de XAMPP, Apache muestra error de puerto. Solución:
1. Cierra **Skype** o **IIS** (usan el puerto 80).
2. O cambia el puerto de Apache a 8080 (ver Paso 3.3).

---

## 8. Stack tecnológico

| Capa | Tecnología | Versión |
|------|-----------|---------|
| **Frontend — Estructura** | HTML5 semántico | — |
| **Frontend — Estilos** | CSS3 (variables, grid, flexbox, animaciones) | — |
| **Frontend — Lógica** | JavaScript ES2020+ (módulos IIFE) | — |
| **Backend** | PHP | 8.0+ |
| **Base de datos** | MySQL | 8.0+ |
| **Servidor local** | Apache (XAMPP) | 8.0+ |
| **Fuentes web** | Google Fonts (Outfit + DM Sans) | — |
| **Sin dependencias externas** | No jQuery · No Bootstrap · No React | ✅ |

---

**VetSystem Pro** · Desarrollado como ejemplo didáctico para TALLER DE APLICACIONES - IPCHILE
**Docente** · Sabina Romrero Rodríguez
*Todos los datos de pacientes y propietarios son ficticios.*
# Veterinaria-PHP
