# ContaLab

**ContaLab** es un simulador de contabilidad financiera creado para registrar asientos contables, validar partida doble y generar reportes básicos desde el navegador.

El sistema combina lógica contable, validaciones de negocio, estructura modular en JavaScript y una interfaz visual limpia.

![Estado del proyecto](https://img.shields.io/badge/estado-versi%C3%B3n%201.0-B85C74)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-C9A66B)
![Licencia](https://img.shields.io/badge/licencia-MIT-8A6F93)

## Características

- Registro de asientos contables con varias líneas.
- Validación automática de debe y haber.
- Catálogo base de cuentas contables.
- Generación automática de cuentas T.
- Balanza de comprobación con saldos deudores y acreedores.
- Estado de resultados.
- Balance general.
- Exportación de movimientos a CSV.
- Persistencia local con `localStorage`.
- Pruebas unitarias del motor contable con Node.js.
- Diseño responsive con estética suave, formal y profesional.

## Vista general

ContaLab trabaja con una lógica simple:

1. El usuario registra una operación contable.
2. El sistema valida que las líneas estén completas y balanceadas.
3. Los movimientos se guardan localmente.
4. El motor contable genera los reportes a partir de los asientos capturados.


## Interfaz

<p align="center">
  <img src="screenshots/inicio.png" alt="Pantalla principal de ContaLab" width="900">
</p>

| Dashboard | Registro de movimientos |
|---|---|
| <img src="screenshots/dashboard.png" alt="Dashboard con indicadores principales"> | <img src="screenshots/nuevo-asiento.png" alt="Formulario para capturar un nuevo asiento contable"> |

| Movimientos guardados | Reportes financieros |
|---|---|
| <img src="screenshots/movimientos-guardados.png" alt="Historial de movimientos guardados"> | <img src="screenshots/reportes.png" alt="Vista de reportes financieros básicos"> |

| Cuentas T | Estado de resultados |
|---|---|
| <img src="screenshots/cuentas-t.png" alt="Cuentas T generadas automáticamente"> | <img src="screenshots/estado-resultados.png" alt="Estado de resultados generado por ContaLab"> |

| Balance general | Guía contable |
|---|---|
| <img src="screenshots/balance-general.png" alt="Balance general generado por ContaLab"> | <img src="screenshots/guia-contable.png" alt="Guía de reglas contables usadas en ContaLab"> |

| Catálogo de cuentas |
|---|
| <img src="screenshots/catalogo-cuentas.png" alt="Catálogo de cuentas incluidas en el sistema"> |

## Tecnologías utilizadas

- HTML5 semántico.
- CSS3 responsive.
- JavaScript con ES Modules.
- Node.js para pruebas.
- GitHub Actions para revisión de calidad.
- GitHub Pages para publicación estática.

## Estructura del proyecto

```text
ContaLab/
├─ assets/
│  ├─ css/
│  │  └─ styles.css
│  └─ img/
│     └─ logo.svg
├─ data/
│  └─ sample-transactions.json
├─ docs/
│  ├─ ROADMAP.md
│  └─ USAGE.md
├─ screenshots/
│  ├─ inicio.png
│  ├─ dashboard.png
│  ├─ nuevo-asiento.png
│  ├─ movimientos-guardados.png
│  ├─ reportes.png
│  ├─ cuentas-t.png
│  ├─ estado-resultados.png
│  ├─ balance-general.png
│  ├─ guia-contable.png
│  └─ catalogo-cuentas.png
├─ src/
│  ├─ accountingEngine.mjs
│  ├─ app.mjs
│  ├─ seedData.mjs
│  └─ storage.mjs
├─ tests/
│  └─ accountingEngine.test.js
├─ index.html
├─ movimientos.html
├─ reportes.html
├─ guia.html
├─ package.json
└─ README.md
```

## Instalación local

Clona el repositorio:

```bash
git clone https://github.com/SofiPv/ContaLab.git
cd ContaLab
```

Ejecuta las pruebas:

```bash
npm test
```

Para abrirlo en local, puedes usar cualquier servidor estático. Por ejemplo:

```bash
npx serve .
```

También puedes abrir `index.html` directamente, aunque se recomienda un servidor local para evitar restricciones del navegador con módulos ES.

## Reportes disponibles

### Balanza de comprobación

Muestra los movimientos acumulados por cuenta, separando saldos deudores y acreedores.

### Cuentas T

Agrupa los cargos y abonos por cuenta para visualizar el comportamiento del mayor.

### Estado de resultados

Calcula ingresos, gastos y resultado neto del periodo.

### Balance general

Presenta activo, pasivo y capital. El resultado del periodo se integra como parte del capital para validar la igualdad contable.

## Pruebas

El archivo `tests/accountingEngine.test.js` valida casos clave del motor contable:

- Asientos balanceados.
- Detección de asientos descuadrados.
- Balanza de comprobación.
- Estado de resultados.
- Balance general.

Ejecuta:

```bash
npm test
```

## Publicación en GitHub Pages

El proyecto incluye un workflow de GitHub Actions para desplegarlo en GitHub Pages.

1. Sube los archivos al repositorio.
2. Entra a **Settings > Pages**.
3. Selecciona **GitHub Actions** como fuente de despliegue.
4. Haz push a `main`.
5. Espera a que termine el workflow **Deploy GitHub Pages**.

## Roadmap

Consulta [`docs/ROADMAP.md`](docs/ROADMAP.md) para ver las siguientes etapas del proyecto.

## Licencia

Este proyecto está bajo licencia MIT.
