# Guía de uso de ContaLab

## 1. Restaurar datos demo

Desde el dashboard o la página de reportes puedes usar el botón **Restaurar demo** para cargar movimientos de ejemplo. Estos datos son ficticios y sirven para probar el sistema.

## 2. Registrar un asiento

Entra a **Movimientos** y captura:

- Fecha.
- Descripción de la operación.
- Cuenta contable.
- Importe en debe o haber.

Cada línea debe tener solamente un importe: debe o haber, pero no ambos.

## 3. Validar el asiento

Al guardar, el sistema revisa:

- Que la fecha exista.
- Que la descripción no esté vacía.
- Que haya al menos dos líneas.
- Que las cuentas existan en el catálogo.
- Que no existan importes negativos.
- Que la suma del debe sea igual a la suma del haber.

## 4. Consultar reportes

En la página **Reportes** puedes revisar:

- Balanza de comprobación.
- Estado de resultados.
- Balance general.
- Cuentas T.

Los reportes se recalculan automáticamente con cada cambio.

## 5. Exportar movimientos

El botón **Exportar CSV** descarga los movimientos registrados en formato `.csv`, útil para revisar la información en Excel o Google Sheets.

## Nota sobre almacenamiento

ContaLab usa `localStorage`, por lo que los datos se guardan en el navegador donde se capturan. No se envía información a servidores externos.
