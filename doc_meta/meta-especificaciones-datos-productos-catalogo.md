# Especificaciones de datos de productos para catálogos en el administrador de ventas

Fuente: Meta for Business, Servicio de ayuda
https://www.facebook.com/business/help/120325381656392?id=725943027795860

Sigue las especificaciones de datos de productos de Meta para agregar correctamente productos a tu catálogo y mostrarlos en anuncios y experiencias de compra en las tecnologías de Meta.

## Índice

1. Campos obligatorios para productos
2. Campos obligatorios para la finalización de compra directa
3. Campos opcionales para productos
4. Otros campos para vender en India
5. Campos admitidos para otros tipos de productos y servicios
6. Formatos y especificaciones de los archivos de datos
7. Más información

---

## 1. Campos obligatorios para productos

Cada campo de un producto representa un atributo del producto. Los siguientes campos son obligatorios para cada producto de tu catálogo. Cuando creas una lista de datos, todos los nombres de los campos y algunos valores admitidos deben estar escritos en inglés de EE. UU.

### `id`
Identificador de contenido único del producto. Si es posible, usa la unidad de mantenimiento de stock (SKU) del producto. Cada identificador de contenido debe usarse solo una vez en el catálogo y debe ser distinto de los identificadores de grupo (`item_group_id`). Este campo distingue mayúsculas de minúsculas, por lo que, por ejemplo, si usas los identificadores "abc123" y "ABC123", se crearán dos productos diferentes. Límite de caracteres: 100.

**Nota:** Para publicar anuncios con contenido multimedia de productos, el identificador del producto debe coincidir exactamente con el identificador de contenido utilizado en el código del píxel de Meta en tu sitio web. Esto nos permite saber que se trata del mismo producto en el catálogo y en el sitio web.

Ejemplos: `123456`, `ABCDEF`, `abc123`

### `title`
Un título de producto relevante y específico, escrito con mayúscula inicial en cada palabra. Consulta las especificaciones de los títulos de los productos. Límite de caracteres: 200. Se recomienda no superar los 65 caracteres para evitar que los títulos aparezcan cortados.

Ejemplo: `Camiseta azul de algodón`

### `description`
Una descripción detallada del producto, incluidas las características específicas o únicas. Usa solo texto sin formato (para usar HTML, consulta `rich_text_description` en la sección de campos opcionales). No escribas texto en mayúsculas ni incluyas enlaces. La descripción debe ser distinta del título. Consulta las especificaciones de las descripciones de los productos. Límite de caracteres: 9.999.

Ejemplo: `Camiseta cómoda de mujer de algodón orgánico color azul real. Mangas cortas y holgada. Ideal para los cálidos días de verano.`

### `availability`
Disponibilidad actual del producto. Valores admitidos: `in stock`, `out of stock`. Los productos agotados no se muestran en los anuncios, lo que evita que se promocionen productos que no están disponibles. Siguen apareciendo en las tiendas de Facebook e Instagram durante hasta 56 días, pero se marcan como agotados.

Ejemplo: `in stock`

### `condition`
Estado del producto. Valores admitidos: `new` (nuevo), `refurbished` (reacondicionado) o `used` (usado).

Ejemplo: `new`

### `price`
El precio del producto. El formato del precio debe ser un número seguido de un espacio y, luego, de un código de divisa ISO 4217 de tres letras. Separa los decimales con un punto (.) y no con una coma (,). No incluyas símbolos de divisas como $, € o £. Si no especificas un código de divisa, se usará la divisa predeterminada que definiste para el archivo de datos.

Ejemplos: `9.99 USD` o `7.99 EUR`

**Nota:** Incluye una sola divisa por archivo de datos. Si quieres agregar precios en otras divisas, sube una lista de países para distintos países.

### `link`
El enlace de la página específica del producto en el sitio web donde las personas pueden obtener más información sobre este producto o comprarlo. Asegúrate de que los enlaces empiecen con `http://` o `https://`. Para vender con las tiendas, los enlaces de los productos deben estar alojados en un dominio de sitio web que sea propiedad de tu negocio.

Ejemplo: `http://www.jaspersmarket.com/products/shirt`

### `image_link`
La URL de la imagen principal del producto. Las imágenes deben estar en formato JPEG o PNG, tener al menos 500 × 500 píxeles y un tamaño máximo de 8 MB. Consulta las especificaciones de las imágenes de los productos.

Ejemplo: `http://www.jaspersmarket.com/products/shirt.jpg`

**Nota:** Si más adelante reemplazas la imagen de un producto, también debes cambiar la URL de la imagen para que se reconozca el cambio y se recupere nuevamente. Por esta razón, evita agregar una imagen de producto de marcador de posición, como una que diga "Pronto aparecerá una imagen", y espera para agregar la imagen final.

### `brand`
El nombre de la marca del producto. Límite de caracteres: 100.

Ejemplo: `Jasper's Market`

### `size`
La talla solo es obligatoria para vender productos en tiendas, y únicamente para categorías de productos específicas, como ropa y calzado.

Usa una palabra, abreviatura o número para ingresar la talla del producto (por ejemplo, "Pequeño", "XL", "12" o "Talla única"). Agrega un espacio entre las palabras y los números (por ejemplo, "US 12" o "15 meses" en lugar de "US12" o "15meses") y no incluyas la palabra "talla" (por ejemplo, "XS" en lugar de "Talla XS"). Límite de caracteres: 200.

Ejemplo: `mediano`

---

## 2. Campos obligatorios para la función de finalización de compra directa

Finalización de compra directa (disponibilidad limitada): permite a las personas comprar productos directamente en las tecnologías de Meta sin salir de la app que están usando. Los siguientes campos son obligatorios para vender productos con la opción de finalización de compra directa.

### `native_commerce`
Controla si el producto cumple los requisitos de finalización de compra directa en las tecnologías de Meta. Valores admitidos: verdadero, falso. "Verdadero" significa que el producto es elegible y "falso" o dejar el campo en blanco significa que no es elegible.

Ejemplo: `true`

### `product_disclosures`
Proporciona este campo si tus productos llevan advertencias de cumplimiento, como advertencias de la Proposición 65 de California o advertencias de asfixia. Si no sabes con certeza si un producto necesita uno, consulta con tu equipo legal o de cumplimiento.

Cada divulgación puede incluir estos subcampos:

- `content` (obligatorio): texto de divulgación.
- `title`: un título para la divulgación.
- `symbol`: una imagen para mostrar con la divulgación, con `url` y `alt_text`.
- `jurisdictions`: jurisdicciones a las que se aplica la divulgación.
- `display_preferences`: lugar donde se mostrará la divulgación, con `surfaces`.
- `taxonomy_public_id`: identificador del tipo de divulgación.

Usa un campo para cada subcampo de divulgación de productos. Asigna un número a cada divulgación por orden (hasta 20 divulgaciones). Por ejemplo:

```
product_disclosures[0].title: Advertencia de cáncer de la Proposición 65
product_disclosures[0].content: Advertencia de cáncer: http://www.P65Warnings.ca.gov
product_disclosures[0].symbol.url: https://www.p65warnings.ca.gov/sites/default/files/warning_symbol.png
product_disclosures[0].symbol.alt_text: símbolo de advertencia de la Proposición 65 de California
product_disclosures[0].jurisdictions: Estados Unidos - California
product_disclosures[0].display_preferences.surfaces: product_page
product_disclosures[0].taxonomy_public_id: us-ca-prop65-cancer
```

---

## 3. Campos opcionales para productos

También puedes agregar varios campos opcionales para los productos de tu catálogo. Se recomienda proporcionar la mayor cantidad de datos de productos relevantes posible a fin de mejorar el rendimiento de los anuncios.

### `sale_price`
Un precio con descuento del producto. Debe ser inferior al precio total. Usa el mismo formato que en el campo `price`. También se recomienda agregar el campo `sale_price_effective_date` para controlar cuándo se muestra el precio de oferta a los clientes. Una vez finalizada la oferta, elimina ese precio para evitar confusiones al consultar los detalles del producto en el administrador de ventas.

Ejemplo: `5.99 USD`

**Nota:** El precio de oferta no se mostrará a los clientes ni a ti en el administrador de ventas si es igual o superior al precio total.

### `sale_price_effective_date`
El día y la hora correspondientes al inicio y la finalización de la oferta. Este campo controla cuándo debe mostrarse `sale_price` a los clientes. Si no agregas este campo, cualquier producto con un valor `sale_price` permanecerá en oferta hasta que elimines el precio de oferta. Usa este formato:

`AAAA-MM-DDT23:59+00:00/AAAA-MM-DDT23:59+00:00`

1. Ingresa la fecha de inicio de la oferta con el formato AAAA-MM-DD, seguida de una "T".
2. Ingresa la hora de inicio con el formato de 24 horas (de 00:00 a 23:59), seguida de la zona horaria expresada en UTC (de -12:00 a +14:00).
3. Escribe una "/". Repite el mismo formato para especificar la fecha y la hora en que finaliza la oferta.

Ejemplo (con la zona horaria expresada en PST - 08:00): `2025-11-24T09:30-08:00/2025-11-30T23:59-08:00`

### `item_group_id`
Te permite configurar variantes del mismo producto, como distintos tamaños, colores o diseños. Ingresa el mismo identificador de grupo en todas las variantes del mismo producto. Cada identificador de grupo debe ser único y no puede ser igual a ningún identificador de contenido individual (`id`) de tu catálogo. Este campo distingue mayúsculas de minúsculas, por lo que, por ejemplo, los identificadores de grupo "Grupo1" y "grupo1" representarían a dos grupos diferentes.

Ejemplo: `Camiseta_1`

### `status` (también llamado `visibility`)
Controla si el producto está archivado en el catálogo. Los productos archivados no se muestran en tus anuncios ni en tu tienda. Valores admitidos: `active` (activo) o `archived` (archivado). Los productos están activos de forma predeterminada.

Ejemplo: `active`

### `additional_image_link`
Hasta 20 URL de imágenes de productos adicionales, separadas por una coma (,), punto y coma (;), espacio ( ) o barra vertical (|). Sigue las mismas especificaciones de imagen que para `image_link`.

Ejemplo: `http://www.jaspersmarket.com/products/shirt2.jpg, http://www.jaspersmarket.com/products/shirt3.jpg`

### `gtin`
Número de artículo de comercio internacional del producto (GTIN), que permite clasificarlo. Este número puede aparecer en el código de barras, el embalaje o la portada de un libro. No todos los productos tienen un GTIN. Proporciona uno solo si sabes con seguridad que es el correcto. No incluyas guiones ni espacios.

Tipos de GTIN:

- UPC (Norteamérica/GTIN-12): número de 12 dígitos
- EAN (Europa/GTIN-13): número de 13 dígitos
- JAN (Japón/GTIN-13): número de 8 o 13 dígitos
- ISBN (libros/ISBN-13): número de 13 dígitos (convierte cualquier ISBN-10 antiguo de 10 dígitos a ISBN-13)
- ITF-14 (paquete de varios productos/GTIN-14): número de 14 dígitos

Ejemplo: `4011200296908`

### `mpn`
El número de pieza del fabricante (MPN) del producto, un código alfanumérico único asignado por el fabricante en algunos sectores para identificar un producto o una pieza específica. Puede aparecer en el embalaje o la etiqueta, o bien estar grabado directamente en el producto. Si no dispones de un GTIN, proporciona un MPN para que el artículo pueda clasificarse correctamente. No todos los productos tienen un MPN. Proporciona uno solo si sabes con seguridad que es el correcto. Límite de caracteres: 100.

Ejemplo: `JAS12345PER`

### `google_product_category`
Elige la categoría de producto de Google más específica que puedas de la lista (disponible en Excel .xls o texto sin formato .txt). Escribe el nombre de la categoría (no se distinguen las mayúsculas de las minúsculas) o su número de identificación.

Ejemplo: `Apparel & Accessories > Clothing > Shirts & Tops` o `212`

**Nota:** Las listas de categorías están en inglés estadounidense. Puedes descargarlas en otros idiomas desde el servicio de ayuda para comerciantes de Google.

### `fb_product_category`
Elige la categoría de producto de Facebook más específica que puedas de la lista (disponible en hoja de cálculo .csv o texto sin formato .txt). Escribe el nombre de la categoría (no se distinguen las mayúsculas de las minúsculas) o su número de identificación.

Ejemplo: `Clothing & Accessories > Clothing > Women's Clothing > Tops & T-Shirts` o `430`

**Nota:** Las listas de categorías están en inglés estadounidense. Hay otros idiomas disponibles para descargar.

### `quantity_to_sell_on_facebook` (también llamado `visibility`)
Este campo solo es relevante para las tiendas en Facebook e Instagram.

La cantidad disponible de este producto que tienes a la venta. Los productos con poca disponibilidad pueden mostrar la etiqueta "Solo quedan unos pocos" en tu tienda. Ingresa un número entero.

Ejemplo: `500`

La cantidad de un producto puede configurarse automáticamente en 999.999 (que representa el infinito) si:

- Configuraste `availability` como `in stock` y no proporcionaste una cantidad.
- Seleccionaste "No se realiza un seguimiento del inventario" o "Continuar vendiendo aunque el artículo esté agotado" en Shopify.

### Campos específicos para cada categoría
Cuando incluyes una categoría de producto de Facebook o Google (`google_product_category` o `fb_product_category`), se recomienda agregar más campos que sean relevantes para esa categoría. Por ejemplo, en el caso de los productos de belleza, puedes incluir `ingredients` (ingredientes). Consulta la lista de campos específicos para cada categoría en Meta for Developers.

### `color`
El color principal del producto. Describe el color en palabras en lugar de usar un código hexadecimal. Límite de caracteres: 200.

Ejemplo: `Azul Francia`

### `gender`
Género al que se dirige el producto. Valores admitidos: `female` (femenino), `male` (masculino) o `unisex`.

Ejemplo: `female`

### `size`
Usa una palabra, abreviatura o número para ingresar el tamaño del producto (por ejemplo, "Pequeño", "XL", "12" o "Talla única"). Agrega un espacio entre las palabras y los números (por ejemplo, "US 12" o "15 meses" en lugar de "US12" o "15meses") y no incluyas la palabra "talla" (por ejemplo, "XS" en lugar de "Talla XS"). Límite de caracteres: 200.

Ejemplo: `mediano`

### `age_group`
Grupo de edad al que se dirige el producto. Valores admitidos: `adult` (adultos), `all ages` (todas las edades), `teen` (adolescentes), `kids` (niños), `toddler` (niños pequeños), `infant` (infantes) o `newborn` (recién nacidos).

Ejemplo: `adult`

### `material`
Material con el que se fabricó el producto. Por ejemplo: algodón, poliéster, denim o cuero. Límite de caracteres: 200.

Ejemplo: `Algodón orgánico`

### `pattern`
Estampado o impresión gráfica del producto. Límite de caracteres: 100.

Ejemplo: `Rayas`

### `rich_text_description`
Descripción del producto que contiene formato de texto enriquecido, como viñetas o varios párrafos. Cuando se proporciona este campo, se mostrará en lugar del campo `description` en las tiendas de Facebook e Instagram. Aun así, debes proporcionar `description` como alternativa. Las descripciones de texto enriquecido no están disponibles para los anuncios. Límite de caracteres: 9.999.

Etiquetas HTML admitidas: `<p>`, `<b>`, `<i>`, `<ul>`, `<li>`

Ejemplo:

```html
<p>Camiseta cómoda de mujer de algodón orgánico color azul real. Corte holgado. Ideal para los cálidos días de verano. Logotipo en la manga izquierda.</p>
<ul>
<li>100% algodón orgánico</li>
<li>Puede lavarse en lavarropas, secar a baja temperatura</li>
</ul>
```

**Nota:** Las vistas previas de cómo se renderizará el texto enriquecido no se muestran en el administrador de ventas.

### `video[0].url`, `video[1].url`, `video[2].url`, `video[3].url` ... hasta `video[19].url`
Hasta 20 campos con un enlace a un video de un producto. Agregar videos te permite mostrar videos de productos en anuncios con contenido multimedia de productos. El campo `video[0].url` será tu video predeterminado. Se recomienda una relación de aspecto de 4:5. Para agregar varios videos por producto, como relaciones de aspecto de 1:1 o 9:16, agrega campos de video adicionales, como `video[1].url` y `video[2].url`.

Requisitos de formato para enlaces de video:

- Asegúrate de que los enlaces empiecen con `http://` o `https://`.
- Extensiones de archivo admitidas: .3g2, .3gp, .3gpp, .asf, .avi, .dat, .divx, .dv, .f4v, .flv, .gif, .m2ts, .m4v, .mkv, .mod, .mov, .mp4, .mpe, .mpeg, .mpeg4, .mpg, .mts, .nsv, .ogm, .ogv, .qt, .tod, .ts, .vob y .wmv.
- Debe ser un enlace directo para descargar el archivo de video, no un enlace a un reproductor de video, como YouTube. Prueba el enlace en tu navegador para asegurarte de que inicie la descarga de un archivo.
- El tamaño de archivo máximo es de 200 MB. No hay límite de tiempo.

Ejemplo: `http://www.jaspersmarket.com/product_video.avi`

### `shipping`
Te permite agregar el texto superpuesto dinámico "Envío gratuito" en los anuncios que muestran contenido multimedia de productos. Ingresa los detalles de envío del producto con el formato `País:Región:Servicio:Precio`.

- Incluye el código del país ISO 3166 de 2 letras.
- Ingresa la región, estado o provincia, o bien omite el dato, pero mantén los signos "::" como se muestra en el ejemplo de Filipinas (PH). **Nota:** El texto superpuesto "Envío gratuito" solo puede configurarse para un país completo, no para regiones específicas.
- Escribe una descripción del servicio de envío, como terrestre o aéreo.
- Ingresa el formato del precio, que debe ser un número seguido por un espacio y, luego, por un código de divisa ISO 4217 de tres letras. Para usar el texto superpuesto "envío gratuito", el precio debe ser 0.0.
- Si ofreces distintos detalles de envío por región o país, sepáralos con una coma (,).

Ejemplo: `US:NY:Terrestre:9.99 USD, PH::Aéreo:300 PHP`

### `shipping_weight`
El peso del producto para su envío en lb, oz, g o kg.

Ejemplo: `0,3 kg`

### `vendor_id`
Un identificador que representa al proveedor del producto, como el vendedor, la marca o la entidad comercial.

Ejemplo: `Proveedor_123`

### `internal_label`
Agrega etiquetas internas para crear conjuntos de productos con mayor facilidad. Por ejemplo, puedes agregar una etiqueta de "verano" a todos los productos incluidos en las promociones de verano y, luego, filtrarlos en un conjunto. Solo tú puedes ver las etiquetas internas.

Escribe el nombre de cada etiqueta entre comillas simples (') y separa las etiquetas con comas (,). Asegúrate de que no haya espacios en blanco al principio o al final de una etiqueta. Límite de caracteres: 5.000 etiquetas por producto y 110 caracteres por etiqueta.

Ejemplo: `['verano','tendencia']`

**Nota:** Si estás usando etiquetas personalizadas (`custom_label_0` a `custom_label_4`) para filtrar conjuntos de productos, se recomienda reemplazarlas por etiquetas internas (`internal_label`). A diferencia de las etiquetas personalizadas, puedes agregar etiquetas internas o actualizarlas sin necesidad de enviar los productos a un proceso de revisión de políticas cada vez que lo hagas, ya que esto puede afectar la entrega de anuncios.

### `custom_label_0`, `custom_label_1`, `custom_label_2`, `custom_label_3`, `custom_label_4`
Hasta cinco campos personalizados para el texto que quieras agregar al contenido del anuncio, como en el título. Límite de caracteres: 100.

Ejemplo: `Rebajas de verano`

### `custom_number_0`, `custom_number_1`, `custom_number_2`, `custom_number_3`, `custom_number_4`
Hasta cinco campos personalizados con cualquier información relacionada con números que quieras usar para filtrar los productos al crear conjuntos de productos. Usa estos campos para filtrar por rangos de números (es mayor que y es menor que). Por ejemplo, puedes usar un campo de número personalizado para indicar el año y, luego, filtrar un rango de años en un conjunto.

Estos campos admiten números enteros entre 0 y 4294967295. No admiten decimales ni puntos, como 5,5 o 10.000.

Ejemplo: `2025`

Estos son los campos opcionales principales disponibles, pero puedes encontrar más en Meta for Developers.

---

## 4. Otros campos para vender en India

Los siguientes campos solo son obligatorios para los productos del catálogo si vendes con tiendas o por WhatsApp en India.

*(La tabla "Campos obligatorios para vender en India" es una sección desplegable que no estaba incluida en el texto copiado. Consúltala directamente en la página original.)*

---

## 5. Campos admitidos para otros tipos de productos y servicios

Los campos cambian según el tipo de producto o servicio que vendas. Hay listas de campos obligatorios y opcionales para los catálogos de:

- Contenido multimedia de streaming
- Apps y software
- Artículos y publicaciones
- Servicios profesionales
- Actividades
- Hoteles, vuelos o destinos
- Inventario y ofertas de automóviles
- Bienes raíces
- Otros productos o servicios no incluidos anteriormente

---

## 6. Formatos y especificaciones de los archivos de datos

- **Formatos admitidos:** CSV, TSV, Excel (XLSX), Hojas de cálculo de Google o XML (RSS/ATOM).
- **Límite de tamaño del archivo:** 100 MB para un archivo subido una sola vez o 4 GB para una lista programada. Se recomienda comprimir los archivos de más de 1 GB en formato ZIP o GZIP para acelerar la subida.
- **Límite de artículos:** se recomienda incluir hasta un millón de artículos por lista de datos. Si la lista contiene más artículos, divídela en varias listas y súbelas por separado.
- **Límite del largo de la línea:** 5 MB (5.242.880 caracteres) por cada línea o hilera de la lista de datos.
- **Subidas programadas:** para configurar subidas programadas de listas, guarda el archivo en tu servidor, en un sitio de alojamiento o en Hojas de cálculo de Google, y proporciona la URL. Se tomarán los datos sobre los productos de tu archivo según la programación que hayas elegido. La URL debe empezar con `http://`, `https://`, `ftp://` o `sftp://`, y debe llevar al archivo (no a tu sitio web ni a otro lugar). Prueba el enlace en un navegador para asegurarte de que abra o descargue tu archivo.

### Comparación de formatos

**XLSX (Excel)**
Formato de Microsoft Excel. En la fila superior, escribe los campos como nombres de columnas. En las filas inferiores, ingresa los datos del producto. La página ofrece una guía para descargar una plantilla XLSX.

**CSV (valores separados por comas)**
Puedes crear un archivo CSV en la mayoría de los programas de hoja de cálculo, como Excel u Hojas de cálculo de Google. En la fila superior, escribe los campos como nombres de columnas. En las filas inferiores, ingresa los datos del producto.

**Nota:** Si creas un archivo CSV en un editor de texto o usas una solución de ingeniería personalizada para generarlo, encierra los campos que contengan comas o espacios entre "comillas dobles" para evitar errores de formato. Para usar comillas dobles dentro de un campo que está encerrado entre comillas dobles, usa comillas dobles consecutivas. Por ejemplo: `"Este producto, diseñado en 2024, cumple las normas ""XYZ"" de elaboración"`. Si usas un programa de hojas de cálculo, como Excel u Hojas de cálculo de Google, no es necesario que hagas eso.

La página ofrece una guía para descargar una plantilla CSV.

**TSV (valores separados por tabulaciones)**
Puedes crear un archivo TSV en la mayoría de los programas de hoja de cálculo, como Excel u Hojas de cálculo de Google. En la fila superior, escribe los campos como nombres de columnas. En las filas inferiores, ingresa los datos del producto. Hay ejemplos disponibles para Productos, Vuelos, Hoteles, Destinos y Vehículos.

**Hojas de cálculo de Google**
En la fila superior, escribe los campos como nombres de columnas. En las filas inferiores, ingresa los datos del producto. Tu lista debe estar en la primera pestaña de la hoja de cálculo de Google, ya que se ignora cualquier otra pestaña. Configura la opción de compartir archivos en Hojas de cálculo de Google para que cualquiera que tenga el enlace pueda acceder.

**XML (RSS/ATOM)**
Es una solución técnica para la lista de datos. Se usa con programas de codificación, como ATOM o editores de texto básicos. Suele tener su origen en sistemas automáticos de proveedores de listas o en servidores web. Usa una serie de etiquetas para delimitar cada artículo. El archivo debe comenzar con una etiqueta de declaración `<?xml` válida. El formato del archivo XML debe ser de varias líneas con un campo por línea. El límite de tamaño de cada línea es de 5 MB. Hay ejemplos disponibles para Productos, Vuelos, Hoteles, Destinos, Viviendas y Vehículos.

---

## 7. Más información

- Crear una lista de datos para tu catálogo mediante una plantilla
- Subir productos a un catálogo con una lista de datos en el administrador de ventas
- Información sobre las subidas programadas de listas de datos a los catálogos
- Solucionar problemas con productos que no aparecen en tus anuncios o en tu tienda de Facebook e Instagram
- Aplicar las reglas de datos de productos en el administrador de ventas

### Otros artículos de la sección "Herramientas de administración"

- Aspectos básicos, Agregar productos, Administrar productos, Administrar conjuntos de productos, Localizar un catálogo
- Especificaciones: Campos y especificaciones de las listas de datos para catálogos; Especificaciones de los títulos de productos; Especificaciones de las imágenes de productos; Especificaciones de las descripciones de productos; Aplicar las reglas de datos de productos; Agregar categorías de productos
- Solucionar problemas

---

© 2026 Meta
