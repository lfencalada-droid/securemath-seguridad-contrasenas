# SecureMath — Laboratorio digital

Proyecto de Modelos Discretos para Ingeniería (B), ESPE · NRC 37344 · Unidad 2.

## Abrir en Visual Studio Code

1. Extrae todo el ZIP a una carpeta. No abras el HTML dentro del archivo comprimido.
2. En Visual Studio Code, selecciona File > Open Folder y abre la carpeta SecureMath_Azul.
3. Comprueba que contiene index.html, style.css, app.js y assets/seguridad.jpg.
4. Si no tienes Live Server, abre Extensions (Ctrl+Shift+X), busca Live Server e instálalo.
5. Abre index.html, haz clic derecho y selecciona Open with Live Server.
6. El navegador mostrará la portada. Pulsa «Cómo usar» para ver las instrucciones de cada sección.

No requiere npm, librerías externas, base de datos ni servicios de pago. Todo se ejecuta en el navegador.

## Guion de prueba para la exposición

| Sección | Qué hacer | Resultado esperado |
| --- | --- | --- |
| Conteo | Política A, calcular | 1 000 000 |
| Conteo | A, activar prohibición de repetición y recalcular | 151 200; reducción 84,88 % |
| Conteo | B, calcular | 208 827 064 576 |
| Conteo | C, calcular | 694 744 259 919 283 200 |
| Probabilidad | A, 1000 intentos, bloqueo desactivado | 0,1 % |
| Probabilidad | A, activar bloqueo y recalcular | 0,0005 % |
| Probabilidad | Mostrar respuesta de contraseñas comunes | 20 % |
| Complejidad | C, 1000000000 intentos/s, calcular | 22,030196 años aproximadamente |
| Resultados | Abrir la sección | Tabla, gráfico logarítmico y recomendación |

En cada sección, «Comparar las tres políticas» despliega una tabla adicional. La opción de impresión está en Resultados. Los cálculos son hipotéticos y no realizan ataques contra cuentas.

## Publicar en GitHub Pages

1. Crea un repositorio público en GitHub.
2. Sube el contenido de SecureMath_Azul (no el ZIP). index.html debe quedar en la raíz; conserva la carpeta assets.
3. Haz commit de los archivos en main.
4. En Settings > Pages, elige Deploy from a branch, main y / (root). Guarda.
5. Cuando GitHub muestre la URL de publicación, ábrela y comprueba las tres herramientas antes de compartirla.

## Archivos

- index.html: estructura semántica, secciones, botones y formularios.
- style.css: paleta azul, celeste y blanco; componentes; adaptación móvil.
- app.js: navegación, cálculos, tablas y ayuda. BigInt para conteos exactos; aproximaciones decimales para probabilidades y tiempos.
- assets/seguridad.jpg: imagen de estilo fotográfico generada para este proyecto, incluida localmente.

## Verificación

La interfaz se probó en Chromium a 1440 px y 375 px con los archivos integrados temporalmente en un documento de prueba, porque el entorno de verificación no permite navegar a servidores locales ni a file://. Se verificaron la carga de la imagen, los botones y resultados, el menú móvil y la ausencia de errores de JavaScript en esas pruebas. El proyecto distribuido mantiene los archivos separados para Live Server y GitHub Pages; comprueba su apertura local antes de publicarlo.
