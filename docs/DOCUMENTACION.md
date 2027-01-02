# Armado de CV — Documentación funcional y técnica

Estado al **5 de octubre de 2026**. Sitio en producción: **https://www.armadodecv.com**

Dueña del proyecto: Valeria Yanina Gil · Instagram @armadodecv.ok · WhatsApp 11 5106-0953 · ayuda.armadodecv@gmail.com

---

## Índice

0. [Resumen: lo que logramos](#0-resumen-lo-que-logramos)
1. [Qué es el sitio](#1-qué-es-el-sitio)
2. [Documentación funcional](#2-documentación-funcional)
   - 2.1 Páginas
   - 2.2 Catálogo y precios
   - 2.3 Cómo compra un cliente (web, link de pedido y WhatsApp)
   - 2.4 Estados y etapas de un pedido
   - 2.5 Mi cuenta (cliente)
   - 2.6 Panel de administración
   - 2.7 Equipo: quien arma los CV en Canva
   - 2.8 Chat entre Vale y el equipo
   - 2.9 Notificaciones y resumen diario
   - 2.10 Modo oscuro
   - 2.11 Sakura (asistente de preguntas frecuentes)
   - 2.12 Reglas comerciales y legales
3. [Documentación técnica](#3-documentación-técnica)
   - 3.1 Arquitectura y servicios
   - 3.2 Estructura del código
   - 3.3 Base de datos (Supabase)
   - 3.4 Seguridad
   - 3.5 Funciones del servidor (Edge Functions)
   - 3.6 Almacenamiento de archivos
   - 3.7 Inicio de sesión
   - 3.8 Apps instalables y notificaciones push
   - 3.9 Dominio, despliegue y entornos
   - 3.10 Medición (visitas, embudo y píxel de Meta)
4. [Operación del día a día](#4-operación-del-día-a-día)
5. [Marketing e integraciones externas](#5-marketing-e-integraciones-externas)
6. [Qué vive fuera de este repositorio](#6-qué-vive-fuera-de-este-repositorio)
7. [Diagnóstico de ventas por la web y mejoras](#7-diagnóstico-de-ventas-por-la-web-y-mejoras)
8. [Pendientes y próximos pasos](#8-pendientes-y-próximos-pasos)
9. [Historial de cambios](#9-historial-de-cambios)

---

## 0. Resumen: lo que logramos

En menos de dos semanas (24/09 → 05/10/2026), Armado de CV pasó de una página estática a un sistema completo de venta y producción:

| Área | Qué quedó funcionando |
|---|---|
| **Tienda web** | Catálogo editable (packs de CV, LinkedIn, asesorías, test vocacional, 7 guías), ventana "Lo quiero" con extras y total en vivo, compra con cuenta (Google o email), pago por transferencia con subida de comprobante, "Pedilo por WhatsApp" en cada producto, checklist gratis en `/gratis`, SEO, legales y botón de arrepentimiento. |
| **Entrega digital** | E-books y guías con el email del comprador estampado en cada página, descarga desde Mi cuenta apenas se aprueba el pago. |
| **Panel de administración** | App instalable en el celu con avisos push: pedidos por etapas (Hoy, Nuevos, Por cobrar, Para arrancar, En proceso, Listos del equipo, En el equipo, Esperando al cliente, Falta LinkedIn, Entregados, Archivo), plazos de entrega en días hábiles, mensajes de WhatsApp listos, ventas por WhatsApp pegando la nota, links de pedido con precio especial, sesiones 1 a 1, métricas, embudo, origen de las ventas y reporte Excel. |
| **Equipo** | App propia para la tablet de quien arma los CV en Canva: recibe cada pack con los textos listos para copiar por sección o por selección, modo trabajo a pantalla completa, "Terminé este CV" que abre el siguiente, video tutorial, marcas y racha personales, lo que cobró y lo que falta. Vale controla lo que le debe, los pagos cada 10 packs y los tiempos por CV. |
| **Comunicación** | Chat interno Vale ↔ equipo (burbuja con ventanita, mensajes sobre un CV puntual, no leídos y avisos push), aviso push por cada pack asignado y resumen diario a las 9. |
| **Experiencia** | Web, panel y equipo fluidos en celu, tablet y compu, con modo oscuro automático o elegido. |
| **Marketing** | Píxel de Meta con consentimiento, contador de visitas y embudo propios, contenido de Instagram programado con Metricool (historias y carruseles "Cómo y dónde"), anuncios solo en Instagram con tope de US$ 23 por día. |
| **Seguridad** | RLS en las 30 tablas, una sola administradora, precios calculados en el servidor, repositorio público sin secretos, chequeo semanal automático (`docs/SEGURIDAD.md`). |

---

## 1. Qué es el sitio

Tienda online de **Armado de CV**, el emprendimiento de Valeria Gil (RRHH – Relaciones Laborales). Vende:

- **Packs de CV** (CV moderno + CV optimizado para filtros ATS, carta de presentación, LinkedIn), con extras (express, idiomas, carga en portales, sección Servicios de LinkedIn).
- **Asesorías** para entrevistas y psicotécnicos: e-books y sesiones 1 a 1 por Google Meet.
- **Test de orientación vocacional**.
- **Guías digitales** para la búsqueda laboral (e-books en PDF con la marca).
- **Cursos pregrabados** (la estructura está lista; todavía no hay cursos cargados).

Hay tres formas de comprar: en la web (cuenta + transferencia + comprobante), con un **link de pedido** que arma Vale, o directamente por **WhatsApp** (Vale carga la venta en el panel). Los CV los arma en Canva el **equipo** a partir de los textos que prepara Vale.

---

## 2. Documentación funcional

### 2.1 Páginas

| Ruta | Qué muestra |
|---|---|
| `/` | Inicio: "Hola, soy Valeria", botón "Ver packs · desde $X" (toma el pack más barato), presentación corta, promesas, **packs de CV y LinkedIn**, bloque "¿Lo necesitás urgente?", banner al checklist gratis, **guías** en carrusel, "Sobre mí", testimonios, cómo comprar, preguntas frecuentes (con Sakura) y comunidad. |
| `/asesorias` | Asesorías para entrevistas y psicotécnicos (e-books, Pack Plus, Pack Premium con Meet, Asesoría para entrevistas) y test vocacional. |
| `/cursos` | Cursos pregrabados publicados (hoy vacío). |
| `/gratis` | Checklist "Revisá tu CV en 10 minutos": descarga sin registro (evento Lead del píxel), para la palabra clave CHECKLIST de Instagram. |
| `/test-ats` | **Test ATS gratis**: la persona sube su CV en PDF y el navegador lo analiza (no se sube ni se guarda): si un ATS puede leerlo, columnas o tablas, contacto, secciones, perfil, largo, fechas, logros, datos personales de más, íconos, título "Curriculum Vitae", viñetas con verbos, frases genéricas y, si pega un aviso, las palabras clave que le faltan. Mide lo mismo que un ATS real: arma la **ficha del candidato** (nombre, contacto, trabajos con fechas, estudios, habilidades y años de experiencia, "Así te lee un ATS"), la **compara con el puesto** (las palabras del aviso pegado o de un área elegida, `lib/ats-roles.ts`; elegir área es obligatorio) y revisa el **formato**. Puntaje: 35% formato, 30% ficha, 35% coincidencia. Las secciones cuentan solo como títulos reales y un problema grave pone un techo (columnas: 60; sin título de Experiencia: 70; sin contacto o sin experiencia visible: 45; sin ningún trabajo con fechas: 50; menos años de los que pide el aviso: 55; casi sin palabras del puesto: 60; 6 problemas o más: 40). El área queda guardada en `ats_checks.area`. Calibrado con CVs reales: los ATS hechos por Vale dan 84–96, los modernos con columnas 60; el detalle se desbloquea con nombre y WhatsApp (1 por número, `ats_check_submit`) y termina ofreciendo los packs. Con menos de 85 (desde el 25/11), la oferta muestra **"Lo que dejo resuelto en tu CV nuevo"** (los puntos que marcó el test, más formato, palabras clave y logros), suma el Pack Premium y avisa del Express en 24 hs. Los interesados aparecen en **Panel → Test ATS** con el mensaje de WhatsApp listo. |
| `/empleos` | **Búsquedas laborales** (pestaña propia del encabezado desde el 25/11): todas las páginas de búsquedas **agrupadas por sector** (Comercio y ventas, Gastronomía, Temporada de fiestas, Supermercados, Aeropuertos, Seguridad, Call centers) con filtros arriba (`app/empleos/jobs-by-sector.tsx`; el sector de cada página está en `SECTOR_OF` de `app/empleos/page.tsx`), el total de búsquedas abiertas hoy, el botón "¿Tu CV pasa el filtro? Test gratis" (desde el 14/12 el test ATS es el primer paso; `components/ats-cta.tsx` lo repite debajo de las búsquedas) y, al final, los packs (Premium incluido). |
| `/empleos/<empresa>` | Una página por empresa o rubro (`lib/empleos.ts`): Starbucks, Burger King, La Anónima, Aeropuertos (se actualizan solas desde sus portales) y call centers, fin de año, shoppings, seguridad y heladerías (tipo `links`: avisos revisados a mano con fecha `checked`, hay que volver a revisarlos antes de promocionarlos). Cada una tiene un link corto (`/shoppings`, `/seguridad`…, en `next.config.mjs`) y termina con los packs (Primer Empleo, Simple, Medium y Premium). |
| `/empleos#alertas` | **Alertas de búsquedas** (desde el 07/12, `app/empleos/job-alerts.tsx`): formulario al final de `/empleos` y de cada página de búsquedas (ahí viene marcado ese rubro). La persona elige rubros (las páginas de `/empleos`), zona (CABA, GBA Norte, Oeste, Sur o Interior; opcional), nombre, mail y WhatsApp opcional (`job_alert_subscribe`; si el mail ya estaba, actualiza rubros y zona). Recibe enseguida un mail con las búsquedas abiertas hoy y después **una vez por semana como máximo, solo si hay búsquedas nuevas** (función `job-alerts`). Baja en `/baja?tipo=alertas&t=…`. Para juntar contactos que buscan trabajo ahora y venderles el CV. |
| `/comprar` | Resumen del pedido, datos de contacto, aceptación de términos y confirmación. Muestra los datos de transferencia **solo después** de confirmar. Opción "Pedilo por WhatsApp". |
| `/pedido/<token>` | Link de pedido armado por Vale: detalle, total (o precio especial) y compra normal. |
| `/datos/<token>` | **Tus datos para el CV**: formulario privado de cada pedido de CV o LinkedIn (reemplaza al formulario de Google). Contacto, puesto objetivo, descripción, fortalezas, experiencia (o "busco mi primer empleo"), estudios, cursos, idiomas y herramientas. Según el pack se suman los colores y la foto (Simple, Medium y Premium), la carta (Medium y Premium) y LinkedIn (Premium y LinkedIn solo). En Primer Empleo la experiencia no es obligatoria: "busco mi primer empleo" ya viene marcado. Y el CV actual (PDF, Word o fotos). Se guarda en el celu y con "Guardar y seguir después"; al enviar queda en el pedido. Abierto mientras el pedido está sin pagar, pago o en proceso (o con el LinkedIn pendiente). No se indexa. |
| `/cuenta` | Mi cuenta (ver 2.5). `/cuenta/pedido/<id>`, `/cuenta/curso/<id>`, `/cuenta/nueva-clave`. |
| `/terminos` · `/privacidad` · `/arrepentimiento` | Legales y botón de arrepentimiento (Ley 24.240). |
| `/admin` | Panel de administración (solo la cuenta admin). App "Armado de CV - Admin". |
| `/equipo` | Panel del equipo (solo integrantes cargados en Equipo). App "Armado de CV - Equipo". |

En todo el sitio público: encabezado con pestañas "Armado de CV" / "Asesorías" / "Búsquedas" / "Test ATS" (en la home del celu, los primeros botones del menú de secciones son "✅ Test ATS gratis" y "💼 Búsquedas"), botón de modo claro/oscuro y Mi cuenta; barra inferior en el celu (Precios, Cómo comprar, Mi cuenta, WhatsApp) (en las páginas de búsquedas, desde el 14/12, la barra es "Test ATS gratis", "Pedir mi CV" y WhatsApp con el mensaje de la página); Sakura; pie con legales; aviso de cookies.

### 2.2 Catálogo y precios

Todo el catálogo se edita desde **Panel → Packs y precios**. Precios vigentes al 05/10/2026 (ARS):

| Categoría | Producto | Precio | Entrega |
|---|---|---|---|
| CV | Pack Simple (2 CV: moderno + ATS) | $35.000 | Servicio |
| CV | Pack Medium (2 CV + carta) | $37.000 | Servicio |
| CV | **Pack Premium** (2 CV + carta + LinkedIn) — *Recomendado* | $65.000 | Servicio |
| CV | Perfil de LinkedIn (sin CV) | $40.000 | Servicio |
| CV | Asesoría de LinkedIn (sesión 1 a 1 de 60 min por Meet) | $30.000 | Sesión |
| Asesorías | E-book individual (a elección entre 3) | $18.000 | Digital |
| Asesorías | Pack Plus (2 e-books) | $35.000 | Digital |
| Asesorías | Asesoría para entrevistas (sesión 1 a 1 de 90 min) | $50.000 | Sesión |
| Asesorías | Pack Premium (Pack Plus + sesión 1 a 1 de 90 min) | $60.000 | Sesión |
| Vocacional | Test de orientación vocacional (CHASIDE + TV-A) | $30.000 | Servicio |
| Guías | Portales de empleo · Búsqueda organizada | $12.000 c/u | Digital |
| Guías | LinkedIn para conseguir trabajo · CV a prueba de filtros ATS | $16.000 c/u | Digital |
| Guías | Cuánto pedir de sueldo · Trabajo remoto desde Latinoamérica | $19.000 c/u | Digital |
| Guías | **Kit Búsqueda Laboral** (Portales + LinkedIn + ATS + Búsqueda) — *Mejor precio* | $45.000 | Digital |

**Extras:** Entrega express 24 hs hábiles ($15.000) · Versión en otro idioma ($15.000 por idioma) · Carga en plataformas de empleo ($15.000 por plataforma) · Sección Servicios de LinkedIn ($20.000, en Premium y Perfil de LinkedIn) · Devolución 1 a 1 del test vocacional ($30.000).

Tipos de entrega (`delivery`):
- **service**: trabajo de Vale y el equipo. Después del pago se coordina por WhatsApp.
- **digital**: e-books y guías. Se descargan apenas se aprueba el pago y el pedido pasa solo a "Entregado".
- **session**: incluye una sesión 1 a 1 por Meet que se agenda (si viene con un pack de CV, queda "Después del CV").
- **course**: curso pregrabado, disponible 12 meses.

> **Entrega al instante (apagada).** La función `verify-receipt` puede leer el comprobante con IA y entregar e-books sin esperar. Está apagada a pedido de Vale (no está cargada `ANTHROPIC_API_KEY`). Todo pago se aprueba a mano.

> **Pago con tarjeta (apagado en la web).** La integración con Ualá Bis está hecha (función `uala`), pero la casilla está apagada: casi todas las ventas son por transferencia y, si alguien pide tarjeta, Vale manda un link de pago de Ualá a mano.

### 2.3 Cómo compra un cliente

**En la web**
1. Toca **"Lo quiero"**: elige e-book si corresponde, suma extras (idiomas y plataformas como chips, con "Otro") y ve el total animado. También puede tocar **"Pedilo por WhatsApp"** y escribe con el producto y precio ya cargados.
2. En `/comprar` completa nombre y WhatsApp, deja una nota y **acepta los términos**.
3. Si no tiene cuenta, la crea ahí con Google o con email. Dentro del navegador de Instagram/Facebook/TikTok no se muestra Google (Google lo bloquea) y arranca en "Crear cuenta".
4. El servidor **recalcula todos los precios** y crea el pedido. Se guarda el **origen** (`anuncio` si llegó desde un anuncio, `web` si no).
5. Ve la **transferencia** (alias, CBU y titular con botones de copiar), transfiere y **sube el comprobante**.
6. Vale revisa y **aprueba el pago**: se habilitan e-books y cursos, se crean las sesiones y, si es solo digital, pasa a Entregado.

**Con link de pedido:** Vale arma el pedido en el panel (productos, adicionales, cliente, precio especial opcional) y manda `armadodecv.com/pedido/<token>`. El cliente sigue el mismo camino desde el paso 2. Vence a los 30 días.

**Por WhatsApp:** Vale pega la nota en "Venta por WhatsApp" (o la comparte desde WhatsApp en Android) y queda un pedido pagado con `source = 'whatsapp'`, sin cuenta de cliente.

### 2.4 Estados y etapas de un pedido

| Estado | Qué ve el cliente |
|---|---|
| Esperando pago | "Transferí el total y subí el comprobante." |
| Revisando pago | "Recibí tu comprobante. Lo confirmo a la brevedad." |
| Pago confirmado | "Tu pago está confirmado. Coordinamos por WhatsApp." |
| En proceso | "Estoy trabajando en tu pedido." (también se pasa solo al **asignar el CV al equipo**) |
| Entregado | "¡Listo! Tu pedido está entregado." |
| Cancelado | Solo lo cancela la administración. |

Además, "**Esperando al cliente**" pausa el plazo de entrega y al retomar suma los días hábiles esperados. En los CVs, el plazo **arranca cuando entra el pedido** (la fecha del pago o de la venta cargada). Desde el 22/10 ya no se usa "Ya tengo los datos": `orders.data_received_at` queda en la base pero no cuenta. La fecha de cada CV en el panel del equipo sigue a la del pedido (un día hábil antes de que venza) y se acomoda sola cuando Vale abre Pedidos.

En el panel, los pedidos se ordenan por **etapas** (`lib/order-stages.ts`): **Hoy** (lo que necesita atención: nuevos, pagos a revisar, recordatorios, entregas que vencen, CV del equipo listo), **Nuevos**, **Por cobrar**, **Para arrancar**, **En proceso** (primero los que hace Vale y después los que está armando el equipo, con el nombre de quién los tiene), **Listos del equipo** (el equipo terminó todos sus CVs: revisar y entregar), **En el equipo** (algún CV asignado sin terminar; también se ven en En proceso), **Esperando al cliente**, **Falta LinkedIn** (el CV ya se entregó y falta el perfil; sin plazo, hasta tocar "LinkedIn entregado"), **Entregados** (completos, últimos 7 días) y **Archivo**. Cada pedido muestra el motivo ("Atrasado 2 días", "Vence hoy", "CV del equipo listo", "Revisar comprobante", "Recordar el pago"…).

Plazo: 4 días hábiles desde el pago (Express 1). Después de las 17 hs o en fin de semana arranca el día hábil siguiente. No descuenta feriados.

### 2.5 Mi cuenta (cliente)

- Ingreso con **Google** o con **email y contraseña** (mostrar/ocultar, recuperar y cambiar contraseña).
- **Mis pedidos**: estado, detalle, subida del comprobante y datos de transferencia.
- **Mis e-books**: descarga en PDF con una línea al pie con su email y número de pedido.
- **Mis cursos** (12 meses) · **Mis sesiones** (fecha y link de Meet) · **Mis datos** (nombre, WhatsApp y permiso para novedades por mail).

### 2.6 Panel de administración (`/admin`)

**La única administradora es valeeria.gil@gmail.com.** Toda cuenta nueva es cliente.

- **App en el celu** ("Armado de CV - Admin", `public/admin.webmanifest`): encabezado propio, barra flotante abajo (Inicio, Pedidos, Venta, Sesiones, Más), botón Atrás que navega dentro del panel, número de pendientes en el ícono, aviso de versión nueva.
- **Ocultar montos**: tapa facturación y montos (para mostrar el panel sin exponer números).
- **Menú por áreas** (desde el 29/12): **Día a día** (Inicio, Pedidos, Sesiones, Equipo, Marketing), **Plata** (Análisis, Ahorro, Finanzas, Cobros), **Tienda** (Precios, E-books, Cursos, Opiniones) y **Clientes** (Formulario, Leads, Preguntas). En la compu va a la izquierda, con "Nueva venta" arriba; en el celu, lo diario en la barra de abajo y el resto en "Más".
- **Estética**: crema y fucsia en degradé, botones chicos y parejos, solo dentro del panel (`app/admin/admin.css`); la web conserva la paleta de la marca y la pantalla del equipo usa la de cada personaje. Tiene modo oscuro propio.
- **Ambiente según el personaje**: Vale elige en Inicio a **Sakura** (parque con cerezo y pétalos), **Inuyasha** (árbol sagrado y pozo, con hojas y luciérnagas) o **Serena** (ciudad de noche, con estrellas). El paisaje se ve fuerte en el saludo y suave detrás de todo el panel, se mueve con el mouse o el dedo y festeja cuando entra un pago o se entrega un pedido. En modo oscuro se hace de noche. El botón de pausa del saludo lo deja quieto (y arranca quieto si el dispositivo pide menos movimiento). Dibujos propios.
- **Burbuja de chat con el equipo** en todas las secciones.

| Pestaña | Para qué sirve |
|---|---|
| **Inicio** | Saludo del personaje, que dice por dónde empezar; contadores en vivo (Te tocan, Para entregar, En el equipo, Entregados del mes); en qué anda el equipo; **Tu lista de hoy** (`lib/today.ts`): todo lo que necesita algo de Vale, lo más urgente primero, cada cosa con su botón (revisar un pago, entregar lo que terminó el equipo, crear la venta de quien mandó sus datos, corregir un texto, hacer textos, asignar, pedir datos, agendar, recordar pagos, pedir opiniones); **Cómo viene el mes** (ventas, facturado, ticket, visitas, conversión, facturación semana a semana y de 6 meses, lo más vendido), **de dónde vienen las ventas** (web, anuncio, WhatsApp, link), embudo **Del clic a la venta** (entraron → Lo quiero → llegaron a comprar → confirmaron → pagaron, más los que pasaron de la web a WhatsApp y las ventas por WhatsApp), reporte Excel anual con la marca y tarjeta para instalar la app y activar los avisos. |
| **Pedidos** | Pedidos por etapas con buscador (arriba, qué mirar: Hoy, Por prioridad, Textos; abajo, todas las etapas con su cantidad, siempre a la vista), en renglones: nombre, pack, qué le falta y un anillo con el avance. Con tres pedidos o menos en pantalla (por ejemplo, al buscar uno), la ficha usa todo el ancho en dos columnas. Al tocar uno se abre la ficha (al lado en la compu, debajo en el celu) con los pasos **Pago → Datos → Textos → Armado → Entrega** (y **LinkedIn**, si el pedido lo lleva) y la **Historia** del pedido (`lib/order-steps.ts`). Se puede arrastrar un renglón a otra etapa. Lo que terminó el equipo se marca entregado con un toque. En los entregados, **Pedir opinión** abre el mensaje y guarda la fecha (`orders.review_asked_at`), así no se le pide dos veces. La ficha tiene una acción principal, botón de WhatsApp con el mensaje del paso (y "Copiar mensaje y número" para WhatsApp Business), comprobante, link privado de Canva, notas, **"Modificar venta"** (ventas de WhatsApp y, desde el 26/11, pedidos de la web que no se pagaron con tarjeta: qué compró, total, nombre y teléfono), "Link de pedido" y **bloque Equipo**: un renglón por pack con **Textos con Claude** (pide, revisa y corrige los textos; si el pack lleva otro idioma, también la versión traducida), **Asignar** (manda los textos al equipo), **Armarlo yo** (Claude lo arma en Canva) y **Reiniciar** (vuelve el pack a cero si se cargó el material de otra persona). Pestaña "Textos para el equipo": packs pagos todavía sin asignar. |
| **Sesiones** | Agendar las sesiones 1 a 1: fecha, link de Meet y estado. |
| **Formulario** | Las preguntas y textos de `armadodecv.com/datos`, con la página en grande al lado, a tamaño real, tal como la ve el cliente según el pack (en compu o en celu). Se cambian títulos, aclaraciones, ejemplos, orden y qué es obligatorio; se escriben las **condiciones del servicio** (una por renglón; el cliente las acepta para poder enviar y en "Ver datos" queda la fecha y el texto que aceptó); se sacan preguntas (menos nombre y teléfono, que unen los datos con el pedido) y se suman propias. En cada pregunta se tilda **en qué packs se pide** (menos nombre y teléfono, que van siempre); quien elige "Todavía no sé" ve lo mismo que en el Simple. La foto solo aparece en los packs con CV moderno. El borrador se guarda solo y la página cambia recién con **Publicar en la página**; se puede descartar o volver al original. |
| **Test ATS y alertas** ("Leads" en el celu) | Arriba, **Alertas de búsquedas** (desde el 07/12): cuántos se anotaron (total, esta semana, bajas, con WhatsApp), cuántos por rubro y la lista con rubros, zona, mails enviados y, si dejaron WhatsApp, "Escribirle" con el mensaje del CV listo y "Ya le escribí". Abajo, los interesados del test ATS. |
| **Equipo** | Ver 2.7. |
| **Marketing** (desde el 2/1) | El equipo de marketing: el resumen del día arriba; los números en vivo (ingresos de 7 días, costo por venta, límite de Meta, próxima publicación); **Para decidir** (propuestas y piezas: Aprobar o No); una tarjeta por agente (Ventas e ingresos, Anuncios y presupuesto, Contenido, Calendario, Comentarios y mensajes, Avisos) con su reporte, cómo fue la semana y **Pedirle algo**; y el **calendario** de publicaciones, donde cada pieza tiene día, hora, formato, texto y estado. Aprobar no publica ni gasta nada: la pieza final la ve Vale antes de que salga. |
| **Packs y precios** | Productos, precios, características, destacados, activo/inactivo, extras y e-books. |
| **E-books** · **Cursos** · **Preguntas del chat** (Sakura) · **Testimonios** · **Datos de pago** | Alta y edición de cada cosa sin tocar código. |

**Venta por WhatsApp.** Se pega la nota ("Nombre / Pack premium + express", una o varias por renglón) y `lib/whatsapp-sale.ts` reconoce cliente, fecha, productos y adicionales. El total sale del catálogo y se puede editar. Las sesiones vendidas así crean la sesión a coordinar. **Trabajo personalizado** (desde el 01/12): para lo que no viene en un pack (por ejemplo, cambios en un CV), se elige "Trabajo personalizado" en la venta o en "Modificar venta", se pone lo que se cobró y qué fue; queda en `order_items.detail` y se ve en el pedido con 📝. Nunca aparece en la web. Desde el 05/12 tiene la misma botonera que un pack de CV (`CUSTOM_WORK` dentro de `TEAM_PACKS`): formulario de datos, "Textos con Claude" (con subida del CV a corregir y el campo "Qué hay que hacer", que arranca con el detalle de la venta), "Asignar" al equipo y "Armarlo yo" en Canva.

### 2.7 Equipo: quien arma los CV en Canva

Desde el 03/10/2026, los CV en Canva los arma un integrante del equipo a partir de los textos de Vale. **El equipo nunca ve precios ni datos de contacto de los clientes**: solo nombre, pack y textos.

**Flujo:**
0. **Link fijo** `armadodecv.com/datos` (el mismo para todos, reemplaza al formulario de Google): el cliente elige su pack, completa los datos, sube el CV y, si quiere, el comprobante. No hace falta cargar el pedido antes. Llega a **Pedidos → Datos recibidos sin pedido**, con aviso al celular; ahí Vale toca **Unir a un pedido** (sugiere el que coincide por teléfono o nombre) o **Crear la venta** (abre "Venta por WhatsApp" con nombre, pack y teléfono, y al guardar une los datos solo). El tacho lo saca de la lista sin borrarlo. Unido, sigue igual que el formulario del pedido.
1. O, con el pedido ya cargado, Vale manda "Pedir los datos" (WhatsApp con el link `armadodecv.com/datos/<token>`). Cuando el cliente lo envía, el pedido aparece en Hoy como **Datos recibidos** y las respuestas y el CV vienen cargados en "Textos con Claude". Con eso (o el material que le mandaron por WhatsApp) salen los textos con el Master Prompt.
2. En Pedidos → ficha → bloque Equipo, **Vale elige en cada pack** quién lo arma (desde el 18/11 Claude ya no arma en Canva por su cuenta): **Asignar** (elige al integrante, con el CV moderno, el CV ATS y la carta si el pack la incluye, notas y fecha) o **Armarlo yo** (Claude lo arma en Canva con la plantilla de mujer o de hombre). Si el pack lleva el extra de **idiomas**, viaja también el mismo CV traducido (moderno y ATS, nunca la carta); sin esa versión no deja asignar.
3. El pedido pago pasa solo a **En proceso** (trigger de la base; si estaba "Esperando al cliente", la pausa se termina sola y esos días hábiles se suman al plazo) y al integrante le llega un **aviso push** "Nuevo CV asignado".
4. El integrante abre el CV en su app, lo arma en Canva copiando los textos y toca **Terminé este CV** (con el link de Canva). A Vale le llega el aviso y el pedido aparece como "CV del equipo listo".
5. Vale revisa, entrega al cliente y paga cada 10 packs (puede adelantar).

**Si se cargó el material equivocado:** el botón **Reiniciar** del pack borra los textos de Claude (y los archivos subidos para ellos, no los del formulario del cliente), el pedido de armado en Canva y la tarea del equipo. Si el integrante ya lo había armado, Vale puede tildar "Pagarle igual": la tarea queda en su historial como "(armado anulado)", sin pack, y sigue sumando a lo que se le debe.

**Pantalla del equipo (`/equipo`, app "Armado de CV - Equipo")** — `components/team-view.tsx`:
- Resumen compacto: CVs pendientes, terminados, lo que tiene a cobrar y el próximo cobro.
- Lista en renglones agrupada en **"Para hoy o atrasados"** y **"Próximos"**, con Empezar/Seguir y cuánto copió.
- **🔒 Por desbloquear**: debajo de "Para hacer", los CV pagos que Vale todavía no asignó, solo con nombre, pack, número de pedido y "Bloqueado" (función `team_locked_work`, sin precios, contacto ni textos). Al asignarlo sale de ahí y pasa a "Para hacer". No aparecen los que hace Vale ("Armarlo yo", o el pedido pasado a "En proceso" sin equipo), los que esperan al cliente ni los de prueba. Arriba de todo, un renglón "N por desbloquear · Ver" lleva a la lista en cualquier tamaño de pantalla. Se actualiza solo cada 5 minutos.
- **Modo trabajo**: un CV a pantalla completa para usar al lado de Canva. Los textos se separan por **sección** (título y contenido en la misma burbuja; la carta va en un solo bloque). Dos modos: **"Tocar copia el renglón"** y **"Seleccionar texto"** + "Copiar lo seleccionado". Lo copiado queda tildado y el texto no desaparece. Copiar marca el CV como "Haciéndolo".
- **Versiones en otro idioma**: pestañas propias ("CV moderno en Inglés", "CV ATS en Inglés"), con el aviso de que van en páginas aparte y de copiar también los títulos (la plantilla los tiene en español). En la lista, el CV muestra "🌎 + Inglés".
- **⚠️ Reportar un error**: en el modo trabajo (arriba, al final y al seleccionar una parte del texto) y en los CV terminados. Se elige el texto, qué pasa (ortografía, un dato no coincide, falta información, repetido o cortado, otra cosa) y la parte que está mal. A Vale le llega como mensaje del chat con aviso push; el CV queda con la marca "Error reportado" y después "Revisado" (`components/team-report.tsx`).
- **Ambiente según el personaje** (desde el 29/12, con el mismo formato que el panel de Vale): el saludo es el paisaje del personaje elegido, que lo alienta con sus frases. **Kenshin** (dojo y torii entre cerezos, con pétalos), **Snake** (base en la nieve, con copos y señales de radar) o **Ezio** (Florencia al atardecer, con hojas y plumas). El mismo paisaje, suave, queda detrás de todo el panel, se mueve con el dedo y se frena con el botón de pausa. Cada personaje trae sus colores, con modo oscuro (`components/team.css`). Se mantienen la línea de estado (radar de Snake, vista de águila de Ezio), la llamada codec, las marcas de urgente, el festejo del cobro y los mensajes al terminar. Dibujos propios.
- **Terminé este CV**: confirmación en la misma pantalla, limpia el link de Canva y abre solo el siguiente.
- **Tus marcas 🏆**: racha de días con CVs terminados (los fines de semana no la cortan), tiempo de hoy y mejor tiempo por pack; al terminar avisa si fue una **nueva marca**.
- Mes a mes, cobros recibidos (pagos y adelantos en secciones plegables con su total; en el panel de Vale, además, por mes: `components/payment-history.tsx`), **video tutorial** (`public/tutorial-equipo.mp4`) y chat con Vale.

**Pestaña Equipo del panel (solo Vale)** — `components/admin/team-admin.tsx`:
- **Errores que encontró el equipo** (`components/admin/team-reports.tsx`), arriba de todo mientras haya alguno sin responder: **Corregir el texto** (cambia el que ve el integrante, también en otro idioma) o **Está bien así**; las dos cosas le avisan por el chat. El número de Equipo en el menú los cuenta hasta que se responden.
- **Cómo viene el trabajo** (`components/admin/team-activity.tsx`, `lib/team-activity.ts`): qué CV se está armando ahora y el resumen de hoy, ayer o la semana (CV terminados, tiempo por CV y paso a paso). Solo está en el panel de Vale.
- **Sin empezar**: los CV asignados de días anteriores que siguen esperando, con **Avisarle** (muestra el mensaje, y al confirmar lo manda por el chat con aviso al celular).
- Lo que se le debe ("Le debés") y **registrar pago o adelanto**: el pago cubre los packs impagos más viejos (`admin_team_pay`).
- **Tiempos**: por pack, cantidad, promedio y mejor tiempo; total de hoy; "⏱ N min" en cada renglón. Los CV de menos de 8 minutos no cuentan (se marcaron sin haberlos hecho en el panel).
- Mes a mes, historial de pagos, CVs asignados con "Marcar como terminado" y "Sacar la asignación" (los textos vuelven al pedido, listos para asignar de nuevo).
- Configuración del integrante (nombre, Gmail con el que entra, tarifa por pack, cada cuántos packs se paga), alta de integrantes y **"Ver como él"** en tamaño celu, tablet o compu.
- Botón para instalar la app del equipo (Android e iPhone/iPad).

### 2.8 Chat entre Vale y el equipo

- Burbuja en la esquina con ventanita (pantalla completa en el celu). La de Vale está en todo el panel; la del equipo en su pantalla (`#chat` la abre).
- Mensajes sueltos o **sobre un CV puntual** (desde el CV se abre el chat con la referencia).
- Contador de no leídos en la burbuja y en la app, actualización en vivo (Realtime) y **aviso push** al otro lado de la conversación.
- Reemplaza a WhatsApp para las consultas de trabajo.

### 2.9 Notificaciones y resumen diario

| Aviso | A quién | Cuándo |
|---|---|---|
| Pedido nuevo · Comprobante subido | Vale | Al confirmar un pedido o subir el comprobante (una vez por pedido y tipo) |
| Nuevo CV asignado | Integrante | Cada pack asignado (vibra y queda fijo hasta tocarlo) |
| CV terminado | Vale | Cuando el equipo toca "Terminé este CV" |
| Datos recibidos | Vale | Cuando el cliente envía su formulario de datos (una vez por pedido; los cambios posteriores se ven en Hoy) |
| Datos nuevos | Vale | Cuando alguien envía el formulario del link fijo, sin pedido todavía (una vez por formulario) |
| Mensaje nuevo | Vale o integrante | Cada mensaje del chat |
| **Resumen del día** | Vale y cada integrante | Lunes a sábado 9 hs: a Vale lo que necesita atención; al equipo sus CVs pendientes. Si no hay nada, no se manda. |
| **Reporte de marketing** | Vale | Todos los días 9:15: cómo viene el día, si hay algo para mirar y cuántas propuestas esperan |

Para recibirlos, cada dispositivo tiene que **activar las notificaciones** desde su panel (botón "Activar avisos").

### 2.10 Modo oscuro

Web, panel y equipo tienen modo claro y oscuro: automático según el dispositivo o elegido con el botón del encabezado (se recuerda en el dispositivo). El logo cambia a su versión blanca en oscuro. El panel de Vale tiene su propia paleta oscura (ciruela y fucsia) y los paisajes pasan a la noche.

### 2.11 Sakura (asistente de preguntas frecuentes)

Versión anime de Vale (`public/brand/sakura.jpg`), en burbuja flotante y en la sección de preguntas. **No usa IA**: busca entre las preguntas cargadas en el panel por palabras clave (`lib/faq.ts`); si no encuentra, ofrece WhatsApp. Los precios en las respuestas salen del catálogo en vivo (`{{precio:id}}`, `{{extra:id}}`).

### 2.12 Reglas comerciales y legales

- **Pago:** transferencia bancaria (tarjeta solo con link de Ualá a mano). El trabajo empieza con el total abonado.
- **Sin cancelaciones ni devoluciones** una vez hecho el pedido; el **botón de arrepentimiento** queda por ley.
- **Packs de CV:** 1 pack por persona y rubro; 3 a 4 días hábiles desde que se tiene toda la información; después de las 17 hs empieza al día siguiente; boceto con 24 hs para cambios sin costo, después $5.000 por cambio. Atención de lunes a viernes de 8 a 18 hs; la demora depende de que el cliente responda rápido. Express en 24 hs hábiles; horario puntual a cotizar.
- **Sesiones 1 a 1:** si la persona falta sin avisar con 24 hs, cuenta como hecha.
- **Cursos:** 12 meses desde la aprobación del pago. **Test vocacional:** orientación, no diagnóstico.

---

## 3. Documentación técnica

### 3.1 Arquitectura y servicios

```
Navegador / apps instaladas (web, Admin, Equipo)
   │
   ├──► Vercel (Next.js 16, www.armadodecv.com)  ── /api/version (aviso de versión nueva)
   │
   └──► Supabase (proyecto wdcijkjmdfypltbafdol)
          ├─ Auth (email + contraseña, Google)
          ├─ Postgres (30 tablas con RLS, funciones RPC, triggers, Realtime, pg_cron)
          ├─ Storage (comprobantes, e-books, cursos, avatares, redes)
          ├─ Vault (claves VAPID, clave del cron)
          └─ Edge Functions (e-books con sello, avisos push, resumen diario, subidas, Ualá, comprobantes)
```

| Servicio | Uso |
|---|---|
| **GitHub** | Código: `saakura14/armado-de-cv` (repositorio **público**) |
| **Vercel** | Hosting, despliegue automático desde `main`, Web Analytics |
| **Supabase** | Base de datos, login, archivos, funciones y tareas programadas |
| **GoDaddy** | Dominio armadodecv.com y DNS |
| **Google Cloud** | Login con Google (proyecto "Armado de CV", marca verificada) y Search Console |
| **Meta** | Píxel "Armado de CV - Web" y anuncios en Instagram |
| **Metricool** | Programación de publicaciones e historias de Instagram (con tope mensual en el plan gratis; si se agota, planificador de Meta Business Suite) |
| **Canva** | Diseño de los CV y del contenido |

**Stack:** Next.js 16.3 (App Router) · React 19 · TypeScript 5.7 · Tailwind CSS 4 (con container queries) · `@supabase/supabase-js` 2.57 · lucide-react · exceljs · Vercel Analytics. Tipografías: Montserrat, Nunito Sans y Cookie.

### 3.2 Estructura del código

```
app/
  page.tsx                Inicio (server component, revalidate 60 s)
  asesorias/ cursos/ gratis/
  comprar/ pedido/[token]/
  cuenta/                 Mi cuenta · pedido/[id] · curso/[id] · nueva-clave
  admin/                  Panel de administración (admin.css: su paleta)
  equipo/                 Panel del equipo
  api/version/            Versión desplegada (aviso de actualización)
  terminos/ privacidad/ arrepentimiento/
  layout.tsx globals.css manifest.ts robots.ts sitemap.ts
components/
  auth-panel.tsx          Login / registro / recuperar contraseña
  order-dialog.tsx        Ventana "Lo quiero": e-book, extras, total
  product-grid.tsx        Tarjetas de productos (Lo quiero / Pedilo por WhatsApp)
  visit-tracker.tsx       Visitas, pasos del embudo y origen (anuncio/web)
  team-view.tsx           Pantalla del equipo (también "Ver como él")
  team-hero.tsx team-scene.ts team.css  Saludo, paisajes y colores de cada personaje del equipo
  payment-history.tsx     Pagos y adelantos del equipo en secciones con su total (los dos paneles)
  team-cheer.tsx team-theme.tsx  Personajes del equipo: figuras, frases, festejos y línea de estado
  team-task-card.tsx      CV del equipo: textos por sección, copiar, modo trabajo
  team-chat.tsx           Chat Vale ↔ equipo (burbuja, ventana, no leídos)
  theme-toggle.tsx        Botón de modo claro/oscuro
  scenes/                 Paisajes que comparten los dos paneles: fondo, lo que flota (canvas), colores y botón de pausa
  data-form.tsx           Lo que ve el cliente en /datos (lo usan la página y la vista previa del panel)
  sakura*.tsx sections.tsx testimonials.tsx site-*.tsx bottom-nav.tsx …
  admin/                  Panel de Vale, un archivo por pestaña (dashboard, orders, team…)
    home-hero.tsx today-list.tsx team-strip.tsx     Inicio: saludo, "Tu lista de hoy" y el equipo
    orders-admin.tsx stage-tabs.tsx order-detail.tsx  Pedidos: etapas, renglones y la ficha
    form-admin.tsx                                  Formulario: editor con borrador y vista previa
    team-activity.tsx use-team-log.ts               Equipo: cómo viene el trabajo
    characters.tsx                                  Personajes, frases y festejos
    scene.tsx scene-art.ts                          Paisajes de los personajes de Vale
    business-whatsapp.ts                            Links que abren WhatsApp Business
lib/
  supabase.ts             Cliente, reparación del hash del login y errores en español
  catalog.ts cart.ts orders.ts order-stages.ts
  form-setup.ts client-form.ts  Formulario de datos: textos y preguntas, y cómo se leen las respuestas
  today.ts                "Tu lista de hoy": qué necesita algo de Vale, por urgencia
  order-steps.ts          Pasos e historia de un pedido
  team-activity.ts        Resumen del trabajo del equipo
  dashboard.ts            Métricas, plazos y embudo
  team.ts                 Tiempos, marcas, racha y pagos del equipo
  whatsapp-sale.ts        Lectura de notas de venta por WhatsApp
  push.ts theme.ts pixel.ts consent.ts seo.ts faq.ts sessions.ts export-excel.ts …
public/
  sw.js                   Service worker de los avisos push
  admin.webmanifest equipo.webmanifest
  brand/ img/ icons/ social/ tutorial-equipo.mp4
supabase/
  migrations/             Historial completo de la base (SQL)
  functions/              Edge Functions
docs/                     Esta documentación y controles de seguridad
```

- Las páginas de catálogo son **server components** con `revalidate = 60`.
- Todo lo que requiere sesión (comprar, cuenta, admin, equipo) son **client components**.
- El tema se aplica antes de pintar con un script en el `<head>` (`lib/theme.ts`, atributo `data-theme`, tokens `--acv-*`).

### 3.3 Base de datos (Supabase)

Historial completo en `supabase/migrations/` (se aplica en orden; nunca se editan migraciones viejas).

**Tablas principales:**

| Tabla | Contenido |
|---|---|
| `profiles` | Nombre, teléfono, email, rol (`client` / `admin`), permiso de novedades. |
| `products` · `extra_groups` · `extra_options` · `product_extra_groups` | Catálogo y extras. |
| `ebooks` · `product_ebooks` · `product_ebook_choices` | E-books incluidos o a elección. |
| `courses` · `lessons` | Cursos y lecciones. |
| `orders` · `order_items` | Pedidos con precios congelados. Columnas clave: `source` (`web` / `whatsapp`), `origin` (anuncio, instagram, recomendación, google, web, otro; la web marca anuncio o web y Vale corrige el resto), `seen_at`, `waiting_since`, `paused_days`, `payment_method`. |
| `order_private` | Link de Canva del pedido (solo admin). |
| `order_links` | Links de pedido con precio especial opcional. |
| `client_forms` | Formulario de datos de cada pedido (uno por pedido, lo crea un trigger): `token` del link, `answers` (jsonb), `files` y `photo` (bucket `cv-sources`, carpeta `forms/<token>/`), `submitted_at` y `seen_at` (Vale lo abrió). `receipt`: comprobante subido por el link fijo. `terms_at` y `terms_text`: cuándo aceptó las condiciones y el texto exacto que tenía en pantalla (también en `open_forms`). Solo admin; el cliente entra por las funciones con el token. |
| `open_forms` | Formularios del link fijo (`armadodecv.com/datos`), sin pedido hasta que Vale los une: `token`, `pack`, respuestas, archivos, `receipt`, `order_id` (al unirlo), `archived_at` (sacado de la lista) y `notified_at`. Los abiertos y nunca usados se borran a los 2 días. Solo admin. |
| `form_versions` | Textos y preguntas de `armadodecv.com/datos` que Vale edita en Panel → Formulario: fila `borrador` (lo que está cambiando) y fila `publicado` (lo que ven los clientes). Sin filas, la página usa el original de `lib/form-setup.ts`. El público solo lee la publicada; edita la admin. |
| `ebook_access` · `course_access` · `sessions` | Accesos y sesiones 1 a 1. |
| `payment_settings` · `card_payments` | Datos de transferencia, tarjeta (apagada) y pagos de Ualá. |
| `faqs` · `testimonials` | Sakura y testimonios. |
| `team_members` | Integrantes: email (Gmail con el que entran), nombre, tarifa por pack, cada cuántos se paga, cuenta vinculada. |
| `team_tasks` | Un CV asignado por renglón de pedido: textos (moderno, ATS, carta), `translations` (jsonb `[{language, cv_modern, cv_ats}]`, desde el 23/11), notas, vencimiento, urgente, estado (`asignado` / `haciendo` / `terminado`), `started_at`, `finished_at`, `progress`, link de Canva, pago que lo cubrió. `order_id` y `order_item_id` pueden ser nulos desde el 26/11: es una tarea anulada con "Reiniciar" que se paga igual. |
| `cv_drafts` | "Textos con Claude" de cada pack: material del cliente (`source_text`, `target_job`, `files` en `cv-sources`), estado (`pedido` / `generando` / `corregir` / `listo` / `error`), textos, `translations`, pedido de corrección (`feedback`, `feedback_files`). `team_notes`: la nota que llevaba la asignación. No se borra al asignar: guarda los textos finales, y si se le saca el CV al equipo el trigger `team_task_texts_back` devuelve los de la tarea (con las correcciones) como `listo`. Solo lo borra **Reiniciar**. |
| `marketing_reports` · `marketing_tasks` · `marketing_calendar` | Marketing (solo admin): reporte por día y agente (`source`: `control` del servidor o `agente`), propuestas y pedidos (`propuesta` → `aprobada` / `rechazada` → `hecha`; `pedido` → `respondido` → `hecha`) y calendario de publicaciones. Funciones: `marketing_pulse()` (números en vivo, solo admin) y `marketing_daily_check()` (escribe ventas, presupuesto, calendario y avisos; no pisa lo que escribió un agente). |
| `cv_builds` | "Armarlo yo": pedido de armado en Canva por Claude (`gender`, `pages`, `languages`, textos, `translations`, `notes`, estado, `design_id`, `edit_url`). Plantillas en `cv_templates`. |
| `linkedin_drafts` | "LinkedIn con Claude": material y bloques del perfil (`sections`). |
| `ats_checks` | Interesados del test ATS: nombre, WhatsApp, mail, puntaje, `issues`, área, y el seguimiento por mail (hasta 3 mails, nunca más). |
| `job_alerts` | Alertas de búsquedas: nombre, mail (único), WhatsApp opcional, `topics` (slugs de `/empleos`), `zone`, `source` (desde qué página), token de baja, `welcome_sent_at`, `last_sent_at`, `checked_at` (último control semanal), `sent_count`, `contacted_at`. Solo la admin; el alta es por `job_alert_subscribe` y la baja por `job_alert_unsubscribe`. |
| `job_openings` | Cada búsqueda que vieron las alertas (`url`, página, título, lugar, zona) con `first_seen_at` (para saber cuáles son nuevas) y `last_seen_at` (abierta si se vio en el último día y medio). La llena `job-alerts` desde `/api/empleos`. |
| `team_sessions` · `team_activity` | Registro del trabajo en el panel del equipo (solo lo lee la administradora; el detalle se guarda 90 días). |
| `team_payments` | Pagos y adelantos al equipo, con los packs que cubre. |
| `team_messages` | Chat Vale ↔ equipo, con CV referido y leído; `report` (error reportado en un texto) y `fixed_at` (cuándo lo respondió Vale). |
| `push_subscriptions` · `push_log` | Dispositivos con avisos activados (admin y equipo) y avisos enviados. |
| `site_visits` · `site_events` | Visitas anónimas por día y página, y pasos del embudo (`lo_quiero`, `checkout`, `whatsapp`). |
| `admin_upload_tokens` | Tokens de un solo uso para subidas de administración. |

**Funciones (RPC)** principales, todas `SECURITY DEFINER`:

| Función | Quién | Qué hace |
|---|---|---|
| `create_order` · `submit_receipt` | Cliente | Crea el pedido recalculando precios / asocia el comprobante. |
| `set_my_order_origin` | Cliente | Marca si su pedido vino de un anuncio. |
| `admin_set_order_status` · `admin_set_waiting` · `admin_set_order_origin` | Admin | Estados (aprobar el pago libera todo), pausa del plazo y origen. |
| `admin_set_data_received` · `admin_delete_order` | Admin | Arranca (o vuelve a cero) el plazo cuando llegan los datos del cliente; elimina una venta repetida escribiendo su número (no si tiene pago con tarjeta). |
| `admin_record_sale` · `admin_update_whatsapp_sale` · `admin_update_whatsapp_sale_items` | Admin | Ventas por WhatsApp y "Modificar venta" (también pedidos de la web desde el 26/11, salvo los pagados con tarjeta). |
| `get_order_link` · `claim_order_link` | Todos / Cliente | Links de pedido. |
| `client_form_get(token)` · `client_form_save(token, answers, files, photo, submit, receipt, terms)` · `client_form_open(token)` | Todos (con el token) | Formulario de datos: leerlo, guardarlo (a medias o enviado) y si sigue abierto. Los archivos solo pueden ir a `forms/<token>/` y únicamente con el formulario abierto (política de subida en `cv-sources`). |
| `client_form_token(order)` | Cliente (dueño del pedido) | El link del formulario en Mi cuenta. |
| `client_form_start(pack)` | Público | Empieza un formulario del link fijo y devuelve su token (tope de 60 por hora). Abierto 30 días para enviarlo y 7 más para cambiarlo. |
| `admin_attach_form(token, número)` | Admin | Pasa las respuestas y archivos de un formulario del link fijo a un pedido; completa el teléfono si faltaba. |
| `admin_update_session` · `admin_review_instant_payment` | Admin | Sesiones y pagos al instante. |
| `my_team_member_id` · `team_link_account` | Equipo | Vincula la cuenta de Google con su ficha del equipo. |
| `team_set_task_status` | Equipo / Admin | Empezar, haciendo, terminado (guarda inicio y fin). |
| `admin_team_pay` | Admin | Registra un pago y cubre los packs impagos más viejos. |
| `team_chat_mark_read` | Admin / Equipo | Marca como leídos los mensajes de la conversación. |
| `team_event` · `team_report_progress` · `team_heartbeat` | Equipo | Registran el avance del trabajo. |
| `admin_mark_review_asked` | Admin | Guarda cuándo se le pidió la opinión a un cliente. |
| `admin_team_report_fixed` | Admin | Marca como respondido (o reabre) un error reportado por el equipo. |
| `track_visit` · `track_event` | Todos | Visitas y embudo (ignoran a la admin). |
| `mark_card_payment` · `instant_eligible` · `finish_receipt_check` · `push_config` · `cron_key` | Solo funciones del servidor | Ualá, comprobantes, claves VAPID y clave del cron. |
| `is_admin()` | Todos | Usada por las políticas de seguridad. |

**Triggers:** `handle_new_user` (perfil al registrarse), `protect_profile_role`, `set_course_expiry` y **`team_task_starts_order`** (al asignar un CV, el pedido pago pasa a En proceso y, si esperaba al cliente, deja de esperar).

**Realtime:** `orders`, `team_tasks`, `team_payments` y `team_messages` (contadores y listas que se actualizan solos).

**Tarea programada (pg_cron):** `daily-digest`, lunes a sábado 12:00 UTC (9 hs de Argentina), llama a la función del mismo nombre con la clave de Vault.

**Marketing, todos los días:** 7:40 `marketing-control` (pg_cron, SQL puro: corre siempre); 8:10 la tarea de Claude en la nube "Equipo de marketing" (Supabase y Metricool: carga el gasto, mide publicaciones, propone y completa los reportes); 8:43 la tarea de Claude en la compu `marketing-meta-diario` (lee en Meta saldo, límite, campañas, lo programado, comentarios y mensajes; necesita la app abierta y la sesión de Meta); 9:15 `marketing-aviso` (pg_cron) manda el aviso al celular. Ninguna publica, responde ni gasta.

### 3.4 Seguridad

- **RLS activado en las 30 tablas.** Catálogo de lectura pública; cada cliente ve solo lo suyo; cada integrante del equipo ve solo sus CVs, pagos y mensajes; solo la admin escribe el resto.
- **Los pedidos no se escriben directo:** todo pasa por funciones que recalculan precios y validan permisos.
- La **clave publicable** de Supabase está en el código (es pública por diseño). La **service role key** y los secretos (Ualá, VAPID privada) viven solo en Supabase.
- **E-books** solo a través de la función que estampa el email del comprador.
- **Una sola administradora**; las cuentas nuevas son cliente y no pueden cambiar su rol ni su email.
- **El equipo no ve precios ni contactos de clientes.**
- Anti-spam (máx. 5 pedidos sin pagar por persona en 24 hs), contraseñas de 8+ caracteres, encabezados HTTP de seguridad (HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy).
- Repositorio **público**: sin CBU, claves ni e-books pagos.
- Controles y chequeo semanal: [`docs/SEGURIDAD.md`](SEGURIDAD.md).

### 3.5 Funciones del servidor (Edge Functions)

| Función | Autenticación | Qué hace |
|---|---|---|
| `ebook-download` | Sesión del cliente | Descarga el PDF con la línea "E-book adquirido por {email} - Pedido #N" en cada página. |
| `notify-admin` | Sesión (adentro; `verify_jwt` desactivado) o token del formulario | Avisos push: `client_form` (a Vale, sin sesión: solo con el token de un formulario enviado en los últimos 15 minutos, una vez por pedido, nunca para pedidos de prueba), `new_order` y `receipt` (a Vale, solo pedidos propios y recientes, una vez por tipo), `task_assigned` (al integrante), `task_done` (a Vale), `chat` (al otro lado de la conversación) y `test`. Usa `web-push` con las claves de Vault; etiquetas para no duplicar y avisos que quedan fijos. |
| `daily-digest` | Clave del cron (Vault) | Resumen de la mañana a Vale y a cada integrante, con los mismos plazos que el panel. Con `{ "marketing": true }` manda solo el reporte de marketing, a Vale. |
| `verify-receipt` | Sesión del cliente | Lectura del comprobante con IA (apagada sin `ANTHROPIC_API_KEY`). |
| `admin-upload` | Token de un solo uso | Sube PDFs de e-books o archivos al bucket público `social`. Borrar el token después de usarlo. |
| `uala` | Sesión / webhook | Pago con tarjeta por Ualá Bis; vuelve a consultar cada orden en Ualá antes de aprobar. Apagado en la web. |
| `cv-drafts` | Clave del cron (Vault) | Lo llama la tarea "Textos de CV y LinkedIn (Armado de CV)", que desde el 16/12 corre en la nube (claude.ai, cada hora de 7 a 23; antes era `textos-cv-claude` en la compu de Vale): `pending` devuelve los textos de CV y LinkedIn pedidos (con links temporales a los archivos, y los **idiomas** del pack desde el 23/11) y los armados en Canva pedidos, con sus traducciones; `notify` avisa al celu de Vale. Las instrucciones de la tarea (master prompt, traducciones en el paso d2, armado en Canva) viven en el prompt de esa tarea en la nube; `~/.claude/scheduled-tasks/textos-cv-claude/SKILL.md` queda como referencia completa de las reglas. |
| `ats-followup` | Clave del cron (Vault) | Seguimiento por mail del test ATS: hasta 3 mails por persona (resultado, cómo corregirlo, último aviso), nunca a quien compró o se dio de baja. |
| `job-alerts` | Clave del cron (Vault), cada 15 min | Alertas de búsquedas: cada 6 horas lee `armadodecv.com/api/empleos` (todas las búsquedas de las páginas de `/empleos` con su zona, `zoneOf` en `lib/empleos.ts`) y las guarda en `job_openings`; manda el mail de bienvenida con las abiertas hoy y, cada 6 días y medio, uno con las nuevas desde el último mail (si no hay nuevas, no manda nada). Solo de 9 a 21. Mismo remitente y `RESEND_API_KEY` que `ats-followup`. |

### 3.6 Almacenamiento de archivos (Storage)

| Bucket | Público | Contenido |
|---|---|---|
| `receipts` | No | Comprobantes (carpeta por usuario, 10 MB, imagen o PDF) |
| `ebooks` | No | PDF de los e-books |
| `course-files` | No | Adjuntos de lecciones |
| `avatars` | Sí | Fotos de perfil |
| `social` | Sí | Imágenes, videos y PDF para redes |

Las piezas de Instagram programadas en Metricool se sirven desde `public/social/` del sitio (`armadodecv.com/social/...`).

### 3.7 Inicio de sesión

- **Email y contraseña** (confirmación de email desactivada) y **Google** (marca verificada: "Iniciar sesión en Armado de CV").
- Al entrar con Google desde una sección del panel (`/admin#pedidos`, `/equipo#chat`), la sección se guarda antes de salir (`acv-return-hash`) y se vuelve a ella; `lib/supabase.ts` repara el hash si llega duplicado (esto resolvió el bucle de login).
- El **equipo entra con su Gmail**: la primera vez, `team_link_account` vincula la cuenta con su ficha. Si se cambia el Gmail en Equipo, se desvincula la cuenta anterior.
- En Supabase → Authentication → URL Configuration deben figurar `https://www.armadodecv.com` y `https://www.armadodecv.com/**`.

### 3.8 Apps instalables y notificaciones push

| App | Manifest | Abre en | Para quién |
|---|---|---|---|
| Armado de CV (web) | `app/manifest.ts` | `/` | Clientes |
| Armado de CV - Admin | `public/admin.webmanifest` | `/admin` | Vale (atajos: Venta por WhatsApp, Pedidos; recibe notas compartidas desde WhatsApp) |
| Armado de CV - Equipo | `public/equipo.webmanifest` | `/equipo` | Integrantes del equipo (tablet) |

- **Push:** VAPID (clave pública en `lib/push.ts`, privada en Vault). `public/sw.js` muestra el aviso (con `tag`, `renotify`, vibración y `requireInteraction` para los CV asignados) y al tocarlo abre la sección correcta.
- En iPhone/iPad los avisos funcionan solo con la app agregada a la pantalla de inicio (iOS 16.4+).
- **Aviso de versión nueva:** el panel y el equipo consultan `/api/version` y muestran "Hay una versión nueva · Actualizar".

### 3.9 Dominio, despliegue y entornos

- **DNS en GoDaddy:** `A @ → 216.198.79.1` (Vercel), `CNAME www → *.vercel-dns-017.com`, `TXT google-site-verification` (**no borrar**).
- **Despliegue:** cada merge a `main` despliega en Vercel; cada rama genera una vista previa. Flujo de trabajo: rama → push → verificación del deploy → merge a `main`.
- **Variables de entorno (opcionales):** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- **Desarrollo local:** `npm install` y `npm run dev`.

### 3.10 Medición (visitas, embudo y píxel de Meta)

- **Visitas propias** (`site_visits`, desde el 28/09): anónimas, por día y página, sin cookies. Ignora a la admin y las páginas privadas.
- **Embudo** (`site_events`): `lo_quiero`, `checkout` y `whatsapp` (cualquier botón de WhatsApp de la web pública), una vez por sesión del navegador.
- **Origen:** si la visita llega con `fbclid` o `utm_source`, el pedido queda como `anuncio`.
- **Píxel de Meta** (conjunto "Armado de CV - Web", activo desde el 27/09, solo con consentimiento de cookies y nunca en el panel): PageView, ViewContent, InitiateCheckout, CompleteRegistration, Lead, Contact (paso a WhatsApp) y Purchase.
- **Vercel Analytics** como segunda fuente de visitas.

---

## 4. Operación del día a día

| Tarea | Dónde |
|---|---|
| Ver qué hay que hacer hoy | Panel → Pedidos → **Hoy** (o el resumen push de las 9) |
| Cargar una venta cerrada por WhatsApp | Botón verde **Venta por WhatsApp** (o compartir la nota desde WhatsApp) |
| Mandar un pedido armado al cliente | Pedidos → **Link de pedido** |
| Aprobar un pago | Pedidos → abrir el comprobante → "Aprobar pago" |
| Pasarle un CV al equipo | Pedidos → ficha → bloque Equipo → **Asignar** (pegar textos) |
| Que Claude arme el CV en Canva | Pedidos → ficha → bloque Equipo → **Armarlo yo** |
| Corregir un pack cargado con el material de otra persona | Pedidos → ficha → bloque Equipo → **Reiniciar** (y elegir si se le paga igual al equipo) |
| Ver cómo va el equipo y cuánto tarda | Panel → **Equipo** (Le debés, Tiempos, Mes a mes) |
| Pagarle al equipo | Equipo → **Registrar pago** (cada 10 packs o adelanto) |
| Hablar con el equipo | Burbuja de chat del panel |
| Ver cómo viene el marketing y aprobar propuestas | Panel → **Marketing** |
| Cambiar un precio o texto | Panel → Packs y precios (se ve en la web en ≤ 1 minuto) |
| Agendar una sesión 1 a 1 | Panel → Sesiones |
| Subir un e-book, pregunta de Sakura o testimonio | Panel → E-books / Sakura / Testimonios |
| Cambiar alias o CBU | Panel → Datos de pago |

**Producción de CVs:**
1. El cliente completa sus datos en `armadodecv.com/datos/<token>` (o los manda por WhatsApp) y Vale pide los textos en **Textos con Claude** (master prompt: solo las 3 experiencias más relevantes para el puesto; si el pack lleva idiomas, Claude escribe también la versión traducida).
2. Los revisa y elige: **Asignar** al equipo o **Armarlo yo** (Claude en Canva).
3. El equipo duplica en Canva un trabajo anterior del mismo género y con la misma cantidad de hojas (Simple: 2; con carta: 3), lo renombra "Cv - NOMBRE APELLIDO", pega los textos y marca "Terminé este CV" con el link.
4. Vale revisa, manda el link de Canva como boceto y, con el OK, descarga el PDF y entrega.

---

## 5. Marketing e integraciones externas

- **Instagram @armadodecv.ok** con **Metricool** (marca conectada). Lo que mejor funciona: la serie **"Cómo y dónde postularme a…"** (carruseles 1080×1350 con el logo de cada empresa). Historias 1080×1920. Reels dinámicos con subtítulos en Montserrat y placa final con el logo. No se repiten fotos.
- **Publicidad solo en Instagram.** Al 26/11: una campaña activa, **"Mensajes IG + WhatsApp"**, con US$ 15 por día (US$ 0,28 a 0,35 por conversación). Límite de gasto de la cuenta: **US$ 50** (hay que restablecerlo cada ~3 días y avisar en el panel con "Ya pagué y restablecí"). Los posts "cómo y dónde" no se promocionan con objetivo Mensajes.
- **Lo que mejor funciona en Instagram** (noviembre): una sola empresa o rubro con un número concreto y una página con los links (Aeropuertos 120 mil personas, La Anónima 82 mil, **shoppings 44 mil y 1.700 compartidos** el 23/11). Los temas genéricos llegan a 1 a 7 mil.
- **El link de la bio lleva a la home**: por eso las búsquedas tienen su propia pestaña "Búsquedas laborales" (ver 2.1).
- **Respuestas automáticas de Meta** (Business Suite → Automatizaciones): "Links de búsquedas laborales" en **comentarios** (palabras como link, postular, dónde, shopping, vigilador, búsqueda: responde en público y manda por privado los links de las búsquedas y los packs) y en **mensajes** (link, shopping, postular, búsquedas). Actualizar sus links cuando cambien los posts de la semana. Siguen las de las guías (GUÍA 20/30/40/50, SUELDO, CHECKLIST, TEST ATS) y "Comentarios que piden info".
- **Canva:** CV de clientes y contenido. Las apps de Canva y el autocompletado de plantillas requieren Canva Enterprise, y Canva no se puede embeber dentro del panel.
- **Google Drive y Sheets:** formulario "Carga de datos para CV / Carta de presentación" para clientes sin CV previo.
- **Destacadas de Instagram:** Web, Servicios, Clientes, Tips, Ofertas, En medios, Info.

---

## 6. Qué vive fuera de este repositorio

| Qué | Dónde |
|---|---|
| E-books (fuente, CSS de marca, armado de PDF) | `Documentos\armado-de-cv-ebooks\` |
| Guías de regalo del pack | `Documentos\armado-de-cv-ebooks\guias-pack\` y OneDrive |
| Contenido de redes (carruseles, historias, reels, tutorial del equipo) | `Documentos\armado-de-cv-ebooks\contenido\` |
| Master Prompt de CVs y flujo en Canva | `Documentos\armado-de-cv-ebooks\flujo-cvs\prompt-cv.md` |
| Plan de Instagram y Meta Ads | `Documentos\armado-de-cv-ebooks\contenido\PLAN-Instagram-y-Meta-Ads.md` |
| PDFs de los e-books vendidos | Bucket privado `ebooks` |
| Secretos (service role, Google OAuth, Ualá, VAPID privada) | Supabase y Google Cloud (nunca en el código) |

Se recomienda una **copia de seguridad** de `Documentos\armado-de-cv-ebooks\` en OneDrive.

---

## 7. Diagnóstico de ventas por la web y mejoras

Revisión del 05/10/2026 con los datos propios (visitas y embudo desde el 28/09) y el Administrador de anuncios.

### 7.1 Qué dicen los números

| Indicador (28/09 → 05/10) | Valor |
|---|---|
| Visitas a la web | 559 (96% entra solo a la home y casi no pasa a otra página) |
| Tocaron "Lo quiero" | 6 (≈ 1%) |
| Llegaron a /comprar | 4 |
| Pedidos web | 3: uno entregado, uno cancelado y uno **sin pagar desde el 03/10** (vino de un anuncio) |
| Ventas por WhatsApp cargadas en el panel | La gran mayoría de las ventas |

**Visitas por día:** ~65 a 120 entre el 28/09 y el 03/10, y **14–15 desde el 04/10**.

### 7.2 Por qué no entran ventas por la web

1. **La campaña de tráfico a la web terminó.** En el Administrador de anuncios, la campaña "Instagram Post" (la que mandaba clics a la web, 772 clics) figura **Completada**. Las dos activas son de **mensajes** (Instagram + WhatsApp), que llevan a la gente al chat y no a la web. Por eso las visitas cayeron de ~100 a ~15 por día.
2. **El cliente de Instagram compra conversando.** Un CV es un servicio personal: la gente quiere preguntar antes de pagar, y el anuncio de mensajes se lo facilita. La web funciona como **catálogo y confianza**, y la venta se cierra por WhatsApp (que sí se registra en el panel).
3. **La compra en la web pide muchos pasos**: crear cuenta → aceptar términos → transferir → subir comprobante. Dentro del navegador de Instagram no se puede entrar con Google, así que hay que crear cuenta con email y contraseña.
4. **Precio de entrada que no coincidía**: el botón decía "Ver packs · desde $30.000" (tomaba la Asesoría de LinkedIn) y el pack más barato cuesta $35.000. **Corregido**: ahora toma el trabajo más barato de la sección (packs y LinkedIn).
5. **No se medía bien el paso a WhatsApp**: solo contaban los botones de las tarjetas. **Corregido**: ahora cuenta cualquier botón de WhatsApp de la web (encabezado, barra inferior, portada, Sakura, pie), así el panel muestra cuánta gente pasa de la web al chat.
6. **La confianza aparece tarde**: los testimonios están después de las guías y de "Sobre mí", y no hay ejemplos de CV terminados cerca de los precios.

### 7.3 Mejoras recomendadas (de mayor a menor impacto)

1. **Decidir el rol de la web.** Si la venta se cierra por WhatsApp, medir el éxito de la web como "pasó a WhatsApp" (ya se mide) y no como compra web. Si se quiere venta directa, volver a correr una campaña de **tráfico** chica (dentro de los US$ 23) hacia la web.
2. **Ejemplos reales de CV (antes / después)** arriba de los precios, con permiso del cliente y datos tapados. Es la prueba más fuerte para un servicio de CV.
3. **Testimonios justo debajo de los packs**, y un contador simple ("+N CV entregados").
4. **Compra sin cuenta**: confirmar el pedido solo con nombre y WhatsApp, y ofrecer la cuenta después (solo hace falta para descargar guías). Es el cambio que más fricción saca.
5. **Página de aterrizaje por anuncio** (por ejemplo `/cv`) con solo los 3 packs, testimonios y WhatsApp, sin guías ni asesorías.
6. **Seguimiento del pedido web sin pagar** del 03/10: escribirle con el mensaje "Recordar el pago" que ya arma el panel.
7. **Revisar los borradores del Administrador de anuncios** ("Revisar y publicar (5)"): hay cambios sin publicar, entre ellos la campaña en borrador "Mensajes IG + WhatsApp".

---

## 8. Pendientes y próximos pasos

- **Al 26/11:** decidir si se promociona la parte 2 de shoppings (27/11, ~US$ 4 por día de viernes a domingo) y un anuncio para quienes hicieron el test ATS (~US$ 2 por día); GOcuotas como medio de pago (falta la comisión y los plazos de la cuenta); pedido #158 a la espera de los datos de la clienta.
- **Equipo:** activar las notificaciones en la tablet del integrante (hoy 0 dispositivos) y actualizar la app a la última versión.
- **Chat:** confirmar con un mensaje real de ida y vuelta.
- **Anuncios:** el límite de gasto de US$ 50 alcanza para ~3 días a US$ 16 por día; restablecerlo antes de que se corte.
- **Emails:** configurar un SMTP propio (por ejemplo Resend) para que lleguen los mails de recuperación, y traducir la plantilla "Reset password".
- **Cursos:** cargar el primero.
- **Contenido:** siguiente guía "Cómo y dónde".
- **Copias de seguridad:** exportar la base una vez por mes (el plan gratuito de Supabase no guarda copias).

---

## 9. Historial de cambios

| Fecha / PR | Cambio |
|---|---|
| 24/09 | Reemplazo del sitio anterior (Vite) por el nuevo sitio en Next.js |
| #1–#10 | Identidad de marca, Asesorías, tienda con cuentas, panel, cursos, legales, Sakura, e-books con sello, Google, guías, píxel de Meta, testimonios |
| #11–#14 | Recuperar y cambiar contraseña, base de datos versionada, documentación, e-books al instante con lectura de comprobante (luego apagado), única admin, anti-spam |
| #15–#19 | Compra desde Instagram (sin Google en el navegador interno), píxel activo, e-books "Cuánto pedir de sueldo" y "Trabajo remoto", `/gratis`, precios escalonados de guías, Ualá (apagado) |
| 28/09 | Resumen de la guía al tocar "Lo quiero", numeración de pedidos real/prueba, mejoras de confianza en la home, SEO, panel con Inicio, métricas, Excel, visitas propias y embudo |
| 29/09 | App del panel, avisos push, ventas por WhatsApp, link de pedido, contadores en vivo, ocultar montos, Canva privado por pedido, aviso de cookies, Asesoría de LinkedIn y para entrevistas, pedidos urgentes, sesiones "Después del CV", "Esperando al cliente" |
| 30/09 | "Editar venta" de WhatsApp también cambia productos y adicionales |
| 03/10 | Facturación semana a semana; "Pedilo por WhatsApp" en cada producto y origen de cada pedido web; de dónde vienen las ventas; "Copiar mensaje y número"; **pedidos por etapas**; **Equipo** (panel, asignación por pack, pagos que cubren CVs, resumen diario a las 9) |
| 04/10 | Login con Google sin bucle; botones de pago sin duplicar; **app del equipo** para tablet y "Ver como él"; copiar por bloque, por renglón o lo seleccionado; carta en un solo bloque; **modo oscuro** en web, panel y equipo; modo trabajo; cambio del Gmail del integrante; abrir el siguiente CV al terminar; al asignar, el pedido pasa a En proceso (trigger); lista compacta; video tutorial y avisos por cada CV asignado; contenido del 5/10 y 9/10 |
| 05/10 | Tarjeta abierta a todo el ancho en compu, tablet y celu; **chat Vale ↔ equipo** (burbuja, no leídos, avisos); textos separados por sección; copiar marca "Haciéndolo"; "Terminé este CV" con confirmación en pantalla y "Marcar como terminado" desde el panel; **tiempos por CV** para Vale y **marcas, récords y racha** para el equipo |
| 05/10 | Esta documentación actualizada; "Ver packs · desde" toma el pack más barato; todos los botones de WhatsApp de la web cuentan en el embudo |
| 05/10 | Catálogo de packs con la identidad de marca en `brand-src/catalogo/` (historia de Instagram y versión para WhatsApp en 2 imágenes 4:5), exportado a `public/social/catalogo/` con `node brand-src/catalogo/render.mjs` |
| 06/10 | Testimonios debajo de los precios y seguidores de Instagram en la home; **Test ATS gratis** (`/test-ats`, `lib/ats-check.ts`, tabla `ats_checks`, pestaña Test ATS del panel) con banner en la home y política de privacidad actualizada |
| 06/10 | Test ATS más exigente: puntajes con techo por problemas graves, perfil, fechas como períodos, logros con números, viñetas y frases genéricas; pago con tarjeta (Ualá) habilitado en la web y opción de mandar el comprobante por WhatsApp |
| 07/10 | Test ATS como un ATS real: ficha del candidato, coincidencia con el puesto por área o aviso, filtro de años de experiencia; área obligatoria y guardada en el panel |
| 07/10 | Test ATS: pide mail y una hora después manda un mail automático con el resultado y los packs (función `ats-followup` cada 10 min con pg_cron, Resend con `RESEND_API_KEY`, de 9 a 21; baja en `/baja`) |
| 07/10 | **Pack Primer Empleo** (`cv-primer-empleo`, $20.000): 1 CV ATS para primer trabajo, lo hace Vale (no está en `TEAM_PACKS`); primero en la lista de CV, con Express y portales; Sakura lo conoce; el mail del test lo ofrece aparte |
| 10/10 | Equipo: "Terminé este CV" confirma en una ventana aparte y el "Sí" se habilita a los 2 segundos (evita el doble toque en la tablet) |
| 10/10 | **Compra sin cuenta** para packs de CV y sesiones: `/comprar` pide nombre, WhatsApp y mail y entra con una sesión anónima de Supabase (`signInAnonymously`), así el pedido, Ualá y el comprobante funcionan igual; `create_order` guarda `orders.customer_email` y rechaza e-books y cursos sin cuenta; el panel muestra "sin cuenta". Se activa con "Allow anonymous sign-ins" en Supabase (Authentication → Sign In / Providers) |
| 10/10 | **Guías**: precios $5.900–7.900 y Kit $19.900; "Sumá una guía con descuento" ($3.900) como extra de los packs de CV (`extra_options.ebook_id`, lo habilita `grant_order_access`); las guías también se compran sin cuenta y el link de descarga llega por mail (`orders.download_token`, página `/descargar`, función `ebook-mail` cada 10 min, `ebook-download` acepta el token); el mail del test ATS ofrece la guía ATS |
| 12/10 | Panel: los CVs del equipo salen de "Para hacer": etapas **Listos del equipo** y **En el equipo** en Pedidos (`teamState` en `lib/order-stages.ts`), y el Inicio cuenta **Para hacer vos / Listos del equipo / En el equipo** en vivo (también escucha `team_tasks`); "CV del equipo listo" ya no aparece en Hoy si el pedido espera al cliente |
| 12/10 | **Feriados**: los plazos de entrega del panel saltean sábados, domingos y feriados nacionales (`lib/holidays.ts` y tabla `public.holidays`, que también usa `admin_set_waiting` para los días en pausa); "Vence mañana" dice "Vence el lunes" cuando el siguiente día hábil no es mañana; la fecha sugerida al equipo y la racha también saltean feriados. Sumar cada año los feriados puente cuando salgan |
| 12/10 | **Test ATS**: al ver el detalle aparecen los packs que le sirven según el puntaje (Primer Empleo, Simple y Medium; con 85 o más, Medium y Premium) con precio y "Lo quiero" ahí mismo, además de WhatsApp |
| 12/10 | **Inicio más dinámico**: menú de secciones con chips debajo del encabezado (marca la sección en pantalla; en el celu reemplaza las pestañas y suma Asesorías), **Los más elegidos** después del hero (`top_products`: lo más vendido en 60 días, con "El más elegido"), **Antes y después** deslizable con el puntaje ATS real 40 → 94 (CV ficticio de Lucía Fernández, versión moderna o ATS) y **¿Qué pack necesito?** (hasta 3 preguntas y el pack listo para pedir). Plazos: "no trabajo fines de semana ni feriados" en el inicio y en los términos |
| 13/10 | **Guías por etapa** (20, 30, 40 y 50+): categoría nueva `etapas` (sección propia "Según tu etapa" en el inicio y en el menú, editable en Admin → Productos), productos `guia-etapa-20/30/40/50` a $12.000 con e-books `etapa-*` (PDF en el bucket privado, fuente en armado-de-cv-ebooks 12 a 15). Se compran sin cuenta y el link llega por mail |
| 13/10 | **Plazo desde los datos**: en los CVs el plazo de entrega corre desde que Vale tiene el CV y el puesto del cliente (botón "Ya tengo los datos", columna `data_received_at`; los pedidos anteriores quedaron con la fecha del pago). **Eliminar venta repetida** en Más opciones: pide escribir el número del pedido y lo saca de las métricas |
| 13/10 | **Análisis** (pestaña nueva, `components/admin/analysis-admin.tsx` y `lib/analysis.ts`): ventas por día, semana o mes, puntos fuertes, qué se vendió, origen, canal y día de la semana; **gasto en Meta** por campaña (tabla `ad_spend`, función `meta-ads` cada 3 horas con el secreto `META_ADS_TOKEN`, o carga a mano), en pesos con el dólar cripto del día, el que sigue ARQ (`fx_rates`, dolarapi.com); **gastos** (tabla `expenses`, únicos o mensuales) y el costo del equipo por CV terminado; resultado del período y matriz **mes a mes** (facturado, Meta, equipo, otros, ganancia, margen) |
| 13/10 | Nueva edición completa del e-book "LinkedIn para conseguir trabajo" (33 páginas: perfil, fórmulas de búsqueda, empleos en publicaciones, 7 formas de postularte, 12 plantillas y plan de 4 semanas); ficha y textos del producto `guia-linkedin` actualizados. La fuente está en la PC (no se sube al repositorio) |
| 14/10 | **Revisión semanal de anuncios** (lunes 9 hs, `meta-ads` con `{weekly:true}`, tabla `ad_reviews`; estado y presupuesto de cada campaña en `ad_campaigns`): qué pausar, bajar o subir dentro del tope diario y cuánto volvió en ventas, con aviso al celu y recuadro en Análisis ("Revisar ahora"). **Ahorro** (pestaña nueva, `components/admin/savings-admin.tsx`, tablas `savings_goal` y `savings_moves`): meta de $10.000.000, reparto de la ganancia (ahorro 45%, para vivir 40%, colchón 15%, ajustable), cuánto transferir este mes, proyección y mes a mes. Aviso de la mañana: plazos desde los datos y con feriados, y avisa si alguien pagó y no mandó los datos. |
| 14/10 | **Personaje que alienta a Gustavo** (`components/team-cheer.tsx`): en su panel elige Freddie, Snake o Ezio (dibujos propios, sin fotos ni logos ni letras de canciones); el personaje le dice frases en su estilo con sus números del día (CVs de hoy, pendientes, lo juntado en el mes) y abajo ve lo juntado en el mes y cuánto falta para el cobro. Reemplaza la tarjeta de metas de compras (tabla `team_goals`, borrada). |
| 14/10 | **Análisis, día por día**: cantidad de ventas arriba de cada barra y resumen del período (ventas, promedio por día, mejor día, días con ventas; cuenta solo hasta hoy). |
| 14/10 | **Hora en que Gustavo empezó cada CV** (`components/admin/task-start.tsx`): en la ficha del pedido y en Equipo dice "Empezó hoy a las 12:01 hs"; mientras está "Haciéndolo", "Reiniciar" lo vuelve a "Para hacer" y borra la hora (el tiempo arranca de nuevo con su próximo "Empezar"). |
| 14/10 | **Tarjeta de ánimo de Vale** en Inicio (`components/admin/vale-cheer.tsx`, base compartida `components/cheer-card.tsx` con la de Gustavo): Sakura, Inuyasha o Serena (chibis propios) con frases en su estilo y sus ventas de hoy y del mes; solo ánimo, sin montos ni metas. |
| 14/10 | **Semáforo de anuncios** (`meta-ads`): la revisión de los lunes cuenta las ventas con origen "anuncio" de los últimos 7 días y dice cuánto gastar por día (🟢 US$23 con 11 o más, 🟡 US$15 con 7 a 10, 🔴 US$10 con menos; Meta no debe llevarse más de $25.000 por venta de anuncio). Mes de prueba 19/10–15/11 alternando semanas a 23 y a 15, con la comparación al terminar. Freno de los jueves 12 hs (cron `meta-ads-freno`): si la semana va a 23 y hay menos de 3 ventas de anuncio, avisa bajar a 15. El origen pasó a ser obligatorio al cargar una venta por WhatsApp. |
| 14/10 | **Por dónde va Gustavo** (`components/admin/task-progress.tsx`, columnas `team_tasks.progress` y `progress_at`, RPC `team_report_progress`): su modo de trabajo informa cuántas partes de cada texto (CV moderno, CV ATS, carta) ya copió a Canva; en Equipo, solo para Vale, el CV en curso muestra el % copiado, una barra por texto y el último movimiento, en vivo. "Reiniciar" también borra el avance. |
| 14/10 | **Festejo de los 10 CVs** (`TeamCelebration` en `components/team-cheer.tsx`): cuando Gustavo completa los CVs de un cobro, su personaje (Freddie, Snake o Ezio) aparece en pantalla completa saltando, con papelitos y una felicitación en su estilo; una vez por cobro en su tablet. En "Ver como él", Vale lo prueba con "Probar el festejo". |
| 14/10 | **Arreglo: editar una venta borraba el CV del equipo.** `admin_update_whatsapp_sale_items` borraba y volvía a crear los productos del pedido, y la tarea de Gustavo se borraba en cascada (pasó con Gimena #44, recuperada a mano). Ahora actualiza los productos en el lugar, y no deja quitar un pack con trabajo del equipo; `admin_delete_order` tampoco borra un pedido con un CV empezado o terminado por el equipo. |
| 14/10 | **Pack Primer Empleo al equipo**: se puede asignar a Gustavo (`TEAM_PACKS`, `ATS_ONLY_PACKS`); el formulario pide solo el texto del CV ATS (sin moderno ni carta) y en su modo de trabajo aparece solo la pestaña CV ATS. Al asignar se puede cambiar cuánto se le paga por ese CV (por defecto su tarifa). |
| 14/10 | **Estado en la tarjeta del pedido**: si un CV del pedido está con el equipo dice "En proceso por el equipo"; cuando el equipo terminó todos, "Listo del equipo". |
| 14/10 | **Equipo**: en "Terminados" Gustavo puede abrir cada CV y ver las notas de Vale, el diseño y los textos. El "% copiado" de las filas en el panel de Vale (y en "Ver como él") es el que informa Gustavo, no lo que Vale copia en su compu para probar. |
| 14/10 | **Análisis en vivo**: se actualiza solo cuando se carga, edita o elimina una venta, un gasto o gasto de Meta (realtime de `orders`, `expenses` y `ad_spend`), y al volver a la pestaña. |
| 14/10 | **Análisis con gastos reales**: Meta cuenta lo que efectivamente cobró (tabla `meta_payments`, cargos "Pagado" y saldo agregado de Facturación; los días posteriores al último cargo cargado se estiman con el gasto diario y se marcan "estimado"); el equipo cuenta lo que Vale le pagó (pagos y adelantos de `team_payments`, el día del pago), no los CVs terminados. La tarea de los lunes carga los pagos nuevos de Meta. |
| 15/10 | **Conexión de Gustavo** (`components/admin/team-presence.tsx`, tabla `team_sessions`, RPC `team_heartbeat`): su app avisa cada minuto mientras el panel está en pantalla y al irse; en Equipo, solo para Vale, se ve "Activo ahora" o "Desconectado", y la lista de entradas y salidas con su duración. |
| 17/10 | **Conexión por rangos**: si Gustavo sale del panel (por ejemplo a Canva) y vuelve antes de 20 minutos, sigue el mismo rango (`team_heartbeat` reabre la visita y evita dobles con un lock); las visitas viejas se unieron en rangos. |
| 17/10 | **Notas y urgente**: la nota de Vale se ve en la fila de cada CV (pendiente o terminado) y Vale la puede editar después de asignar; `team_tasks.urgent` muestra un rayito ⚡ (también si vence hoy o está atrasado). Al asignar, "Es urgente" viene tildado si el pedido tiene Express. |
| 17/10 | **Precio por WhatsApp**: `products.whatsapp_price` (la guía de LinkedIn sale $16.000 por WhatsApp) y cada producto de una venta tiene su "cobrado" editable (`price` en el item de `admin_record_sale` y `admin_update_whatsapp_sale_items`). En Editar venta, lo que se agrega suma su precio al total ya cobrado. Se configura en Productos. |
| 17/10 | **Pedidos → Textos para el equipo**: los pedidos pagados con packs de CV sin asignar, en orden de número, con aviso si esperan al cliente, faltan datos o vencen. |
| 17/10 | **Contenido 18–31/10**: carruseles "Cómo y dónde" de McDonald's, Volkswagen, Coca-Cola FEMSA y Coto; 7 reels de 20 s hechos con los carruseles (`armado-de-cv-ebooks/contenido/video/render-reel-cyd.ps1`); historias de nueva guía y testimonios 4 a 6. Todo programado en Meta Business Suite, solo Instagram. |
| 18/10 | **Títulos que no se copian**: en el panel del equipo, los títulos de sección del CV (PERFIL PROFESIONAL, EXPERIENCIA LABORAL, Idiomas…) se ven en gris y no se copian (ya están en la plantilla de Canva); nombres y puestos en mayúsculas sí se copian. También se sacan los `##` y `**` del texto. |
| 18/10 | **Express primero**: en "Textos para el equipo" los pedidos con Express van arriba, con la etiqueta ⚡ Express. |
| 19/10 | **Urgentes y personaje**: en el panel del equipo los urgentes (Express 24 hs: al asignar, "Es urgente" viene tildado si el pedido tiene Express) van primero; un CV con la demora común que vence hoy muestra "Para hoy" pero no va en rojo y en rojo, con la marca del personaje elegido (Snake ❗, Ezio 🗡️, Freddie 🎤). Al terminar un CV, el personaje le dice una frase (escrita por nosotros, no citas de los juegos). |
| 19/10 | **Panel con el tema del personaje** (`components/team-theme.tsx`): fondo, saludo, títulos y una línea de estado según el personaje: radar de Snake (un punto por CV, rojo el urgente) y "llamada codec" al abrir un CV; techos y un águila que cruza, más "vista de águila" (el resto se apaga mientras hay urgentes) para Ezio; escenario con reflectores para Freddie. Las tarjetas y el modo trabajo quedan blancos; con "reducir movimiento" no se anima. |
| 19/10 | **Viñetas a Canva**: si el texto copiado tiene viñetas, también va como HTML con una lista real, así Canva las pega como lista con puntos. |
| 19/10 | **Plan de ahorro en Meta**: reglas en `savings_goal` (tope US$11 por día, US$80 por semana, pausar arriba de US$0,40 por conversación, US$6 por venta de anuncio, alerta de saldo en US$75). `meta-ads` revisa con esas reglas (semáforo 11/8/5, publicación ganadora en lugar de la campaña más cara, tasa de cierre de conversaciones) y en cada corrida suma el gasto desde el último cobro de Meta: al llegar a la alerta manda una notificación por ciclo (`ad_alerts`). En Análisis, tarjeta "Saldo de Meta" con la barra hacia US$75 y "¿Te cobró Meta? Anotalo". La tarea de Claude que carga el gasto pasó a diaria y lee de Metricool (sin Chrome). |
| 19/10 | **Mis finanzas** (pestaña nueva, solo admin): la plata personal de Vale aparte del negocio. `personal_items` (ingresos y gastos fijos con día de vencimiento, planes en cuotas y deudas con saldo) y `personal_moves` (lo que entró o salió; atado a un fijo o cuota lo marca pagado). Resumen del mes (entra, fijos y cuotas, día a día, te queda), "Para pagar" y "Para cobrar" con "Pagué"/"Cobré", préstamos con lo que falta, carga rápida, gastos por categoría y "Para clasificar". La función `personal-reminders` (pg_cron, 9 hs) avisa al celu lo que vence en 2 días. Los datos se cargan directo en la base (el repo es público). |
| 19/10 | **Retiro de la semana** (Análisis): como todo queda en Ualá (rinde todos los días), el negocio le "paga" a Vale en los números. Ganancia de la semana anterior = ventas − gasto de Meta al dólar cripto − CVs terminados por el equipo − otros gastos (los mensuales, su parte); primero llena el colchón del negocio (`savings_goal.cushion_target`, $200.000, hasta la mitad de la ganancia) y el resto se puede retirar. "Me lo retiré" lo guarda en `business_withdrawals` y como ingreso en Mis finanzas, que muestra "Tu parte en Ualá". |
| 19/10 | **Toda tu plata** (Mis finanzas): por mes, negocio y personal juntos sin contar dos veces: entró (ventas del negocio + ingresos personales, sin los retiros semanales) y salió (Meta, equipo y gastos del negocio + gastos personales, sin lo marcado como negocio); en el mes actual y los que vienen suma aparte lo que falta cobrar y pagar. Tabla mes a mes; marca los meses sin sueldo cargado como incompletos. |
| 20/10 | **Textos con Claude** (Pedidos → Equipo, por pack): "Textos con Claude" abre el material del cliente (CV base o formulario pegado, PDF o fotos en el bucket privado `cv-sources`, puesto objetivo y pedidos, si lleva carta) y lo deja en `cv_drafts` como "pedido". Una tarea programada de Claude en la compu de Vale (`textos-cv-claude`, cada 30 min de 7 a 24) los toma con la función `cv-drafts` (pg_net + x-cron-key, links firmados de 15 min), escribe CV moderno, CV ATS y carta con el master prompt y el formato de siempre, los guarda y avisa al celu. Al tocar "Asignar" vienen cargados para revisarlos. Sin costo de API: usa la suscripción de Claude. |
| 20/10 | **Revisar y corregir textos de Claude**: cuando están listos, "Revisar textos" en la placa muestra CV moderno, ATS y carta para editarlos a mano, pedirle una corrección a Claude ("¿Qué hay que corregir?" → estado `corregir` con `feedback`; corrige solo eso y respeta los cambios a mano) o "Aprobar y asignar" (abre Asignar con los textos aprobados). Acepta Word (.docx; el .doc viejo puede pedir guardarlo como .docx). |
| 21/10 | **LinkedIn con Claude** (placas con Perfil de LinkedIn o Pack Premium): "LinkedIn con Claude" toma el mismo material del CV (o uno nuevo) y lo deja en `linkedin_drafts` como "pedido". La tarea `textos-cv-claude` (función `cv-drafts`, lista `linkedin`) escribe el perfil completo por bloques en el orden de LinkedIn: titular, acerca de, una experiencia por puesto, formación, cursos, idiomas, aptitudes, "abierto a trabajar" y URL. En "Revisar LinkedIn" cada bloque se edita y se copia con un botón (con el límite de caracteres de LinkedIn); se puede pedir una corrección con capturas, y "Ya lo cargué" borra el borrador. |
| 22/10 | **El plazo vuelve a contar desde que entra el pedido**: se sacaron "Ya tengo los datos", "Todavía faltan datos" y el aviso "Faltan los datos", porque olvidarse de marcarlo corría los vencimientos. `deliveryDeadline` usa `paid_at`. La fecha de las tareas del equipo (`team_tasks.due_on`) se iguala a la del pedido menos un día hábil cada vez que se carga Pedidos, así Gustavo ve los atrasados primero. La lista de textos se ordena por vencimiento. El resumen diario (`daily-digest`) cuenta igual. |
| 22/10 | **CV entregado, falta LinkedIn** (Premium o pack + Perfil de LinkedIn, En proceso): marca el pedido entregado (el plazo deja de correr) con `orders.linkedin_pending`. Queda en "Entregados" y en "Hoy" con "Falta el LinkedIn", con la fila de LinkedIn con Claude a mano, hasta tocar **LinkedIn entregado** (RPC `admin_set_linkedin_pending`). El cliente ve que el CV ya está y que el LinkedIn se coordina por WhatsApp. |
| 24/10 | **Más entradas a la web y venta de guías**: página **/links** para el link de la bio de Instagram (test ATS, packs, guías, guías por edad, checklist y WhatsApp); en el resultado del test ATS, "¿Preferís arreglarlo vos?" con la guía ATS y el Kit; el 2.º mail del test suma el Kit. Se trajo al repo el código de `ats-followup` (3 mails) y `order-mail` que ya estaba publicado desde otra rama. |
| 25/10 | **Tanda del equipo descontando adelantos**: los CVs más viejos que ya pagó un adelanto (`covered` en `batchStats`) no cuentan para la tanda; el contador, "Completó la tanda" y el festejo usan solo los CVs que quedan por cobrar. Al registrar el pago, esos CVs cubiertos también se marcan pagos. |
| 26/10 | **Test ATS para el tráfico de anuncios**: 99 visitas del anuncio y 1 test en un día (en el celu casi nadie tiene el CV en PDF). La página pone arriba "¿No tenés tu CV en PDF? Mandámelo por WhatsApp" y en el celu muestra el test antes de la explicación. Pasos nuevos en `site_events`: `test_subido` (eligió un PDF) y `test_puntaje` (vio el puntaje). |
| 26/10 | **Página de venta de la guía ATS** (`/guias/cv-ats`): landing para anuncios con el gancho "Tenés experiencia, pero no te llaman a entrevistas", capítulos de la guía, compra directa con el mismo diálogo del catálogo (`components/buy-button.tsx`), y salidas al test ATS y a los packs. |
| 26/10 | **Visitas de la guía y de /links**: `track_visit` cuenta aparte `/guias/cv-ats` (landing del anuncio de la guía) y `/links` (bio de Instagram) en vez de mandarlas a "Otras"; el panel las nombra (también "Test ATS"). Migración `20261026180000_visitas_guia_links`. |
| 26/10 | **Páginas "Trabajar en <empresa>"** (`/empleos/[empresa]`, atajo `/laanonima`): para los carruseles "Cómo y dónde". Lee en vivo las búsquedas del portal oficial (`lib/empleos.ts`, cada 1 hora), separa las que no piden título, explica cómo postularse y ofrece el CV (WhatsApp) y el test ATS. Primera: La Anónima (portal HiringRoom; Quilmes se descartó). También está en /links y el contador de visitas la cuenta aparte (migración `20261026190000_visitas_empleos`). |
| 26/10 | **Trabajar en Starbucks** (`/empleos/starbucks`, atajo `/starbucks`): la página de empleos también lee portales Genoma.work (el que usa el botón "Postular acá" de starbucks.com.ar) y agrupa por ciudad cuando todas las búsquedas son del mismo puesto. Cada empresa tiene sus propios pasos y textos en `lib/empleos.ts`. La Anónima queda armada para más adelante. |
| 27/10 | **Nombre y apellido en el panel del equipo**: al asignar un CV, la tarea guarda el nombre completo del cliente (sin notas tipo "- CV para el hijo", nunca el mail) para no confundir clientes con el mismo nombre. Se actualizaron las tareas existentes. |
| 27/10 | **Pedir la carta a Claude**: si un pack con carta (Medium o Premium) se pidió con "Lleva carta" destildado, al revisar los textos aparece "Pedir la carta a Claude", que la escribe sin tocar los CV. Una corrección también guarda si lleva carta. |
| 28/10 | **Armarlo yo (armado en Canva)**: en cada pack de CV, el botón "Armarlo yo" (también si ya está asignado) abre un diálogo con los textos (del equipo o de Claude), plantilla mujer u hombre, y páginas e idiomas que salen del pack. Guarda el pedido en `cv_builds`; la tarea "textos-cv-claude" copia la plantilla de `cv_templates` en Canva, la nombra "Cv - NOMBRE", reemplaza los textos, guarda el link (aparece "Abrir en Canva") y avisa al celu. Migración `20261028120000_armado_en_canva`, función cv-drafts v5. |
| 28/10 | **Trabajar en Aeropuertos Argentina** (`/empleos/aeropuertos`, atajo `/aeropuertos`): la página de empleos también lee portales SuccessFactors por su listado público en XML (título, número de búsqueda y descripción). El aeropuerto sale del título ("- Jujuy") y si no, de "Ubicación:" en la descripción; las búsquedas que se llaman solo "NIVEL 1" toman el título de la descripción. |
| 28/10 | **Mensaje a los leads del test ATS con precio**: el mensaje listo de "Escribirle" en el panel del test ATS ahora ofrece CV moderno + CV ATS a $35.000 en 3 a 4 días hábiles (Express +$15.000) y pregunta para qué puesto se postula. |
| 30/10 | **Pedidos: vista "Por prioridad"**: junta los CV pagados que nadie empezó (ni Vale ni el equipo, que tiene la tarea sin abrir), del más urgente al más nuevo: atrasados, vencen hoy, Express, y después por fecha de entrega; los que esperan al cliente van al final. Inicio muestra "N CV sin empezar, X atrasados" con acceso directo. |
| 30/10 | **Inicio de la web**: el botón principal dice "Ver packs · CV + CV ATS $35.000" (precio del Pack Simple) en vez de "desde $20.000", que es solo para primer empleo. |
| 30/10 | **Textos que le pasaste: copiar varios juntos**: cada párrafo tiene una casilla para tildarlo; abajo aparece "Copiar los N elegidos" (en el orden del texto, con una línea en blanco entre párrafos) y "Destildar". Cada sección tiene además "Ver todo junto", que la muestra en un solo bloque para seleccionar a mano cualquier parte, también en el celu. |
| 01/11 | **Aviso del saldo de Meta, en el servidor**: `meta-ads` (cada 3 hs, con la compu apagada también) calcula el saldo desde el último "Saldo actual" anotado (savings_goal) o el último cobro, suma el gasto cargado y estima los días sin cargar con los presupuestos activos de ad_campaigns. Avisa a US$60 y a US$75 (una vez cada uno por ciclo) y, pasado US$85, cuenta un ciclo nuevo porque Meta cobra solo. La tarea diaria además lee el saldo real de Facturación cuando hay navegador. |
| 01/11 | **Test ATS: los packs se ven con el puntaje**: la oferta con precios y "Lo quiero" aparece apenas sale el puntaje, no solo después de dejar los datos (el 87% no los dejaba). Los 3 mails automáticos del seguimiento siguen igual. |
| 01/11 | **Promo 20.400 (1 al 8/11)**: la guía "CV a prueba de filtros ATS" va incluida en el Pack Simple y el Medium (product_ebooks), así llega sola por mail al confirmarse el pago. El cron `fin-promo-guia-ats-20k` la saca el 9/11 a las 0 hs; quien ya la recibió la conserva. |
| 02/11 | **Tablero del equipo: cada mes arranca de cero**: "Terminados" pasa a "Este mes" (solo los CV del mes en curso) y hay una solapa nueva, "Mis meses", con una tarjeta por mes: CVs, ganado, cobrado, días trabajados, mejor día, urgentes, tiempo promedio y el más rápido, desglose por pack y "Tu mejor mes". La primera semana de cada mes aparece arriba "¡Cerraste <mes>!" con su resumen. La tabla "Mes a mes" del costado se reemplazó por esa solapa. |
| 02/11 | **Audios en "Textos con Claude"** (CV y LinkedIn): se pueden subir audios (notas de voz de WhatsApp .opus/.ogg, .mp3, .m4a, .wav, etc., hasta 25 MB). Al subirlos, la función `transcribe-audio` los pasa a texto con Whisper en Groq (secreto GROQ_API_KEY) y guarda "<audio>.txt" al lado, que aparece en la lista como "(transcripción)" y Claude lee como un archivo más. Quitar el audio quita su transcripción. Ayuda compartida en `lib/source-files.ts`. |
| 02/11 | **Tablero del equipo: todo arranca de cero cada mes**: "Tus marcas" (mejor tiempo por pack y racha), el récord al terminar un CV, "Tu próximo cobro" (CVs y adelantos del mes) y "Tus cobros" muestran solo el mes en curso. Lo que quedó de meses anteriores (CVs sin pagar menos adelantos sin cubrir) va en una sola línea de la cuenta ("− $X de adelanto de antes" o "+ $X que te quedaron de antes"), así el total es el mismo que en el panel de Vale (`monthBatch` en lib/team.ts). El historial queda en "Mis meses". |
| 02/11 | **Revisión semanal de anuncios, reglas al día**: las campañas de tráfico (Test ATS, guías) se miden por los contactos que dejan en el test, no por conversaciones; nunca aconseja pausar la campaña más barata; el semáforo usa niveles según el tope diario (23, 16 y 10) y la meta por venta pasó a US$9; el límite por conversación a US$0,60; y lo que sugiere promocionar es un posteo que venda el CV, nunca un "Cómo y dónde". |
| 02/11 | **Límite de gasto de la cuenta de Meta (US$75)**: `meta-ads` ahora también sigue el límite que Vale puso en Facturación (savings_goal.meta_limit_usd, lo gastado contra él y desde qué día) con el gasto cargado o estimado con los presupuestos, y avisa al celu cuando quedan US$15 y US$5. Cada corrida guarda el saldo y el límite calculados en savings_goal.meta_status. |
| 02/11 | **Barra urgente de Meta en el panel**: arriba de todas las secciones aparece en rojo cuando quedan US$15 o menos para el límite (o ya se cortaron los anuncios) y cuando el saldo llega a US$75 (en amarillo desde US$60), con los días que faltan. "Ya pagué y restablecí" pone el límite y el saldo en cero desde hoy y recalcula; "Ver" lleva a Análisis. |
| 02/11 | **Textos para el equipo: los que esperan al cliente van aparte**: abajo de la lista, en su propio bloque "Esperando al cliente", y no suman en el número de la etapa. Arriba quedan solo los que ya tienen la info, en orden. |
| 03/11 | **Test ATS: la guía ATS aparece apenas sale el puntaje** (antes solo después de dejar los datos), como compra chica para quien no está listo para un pack. **Mails de seguimiento del test**: el tercero ya no manda a WhatsApp sino a elegir el pack en la web (WhatsApp queda para pedidos y consultas), y los tres muestran la promo de la guía ATS de regalo con el Pack Simple o Medium hasta el 8/11 (la línea se va sola después). |
| 03/11 | **Página /promo para el remarketing del Test ATS**: la ven quienes ya hicieron el test y no compraron (anuncio solo en Instagram). Muestra la promo de la guía de regalo hasta el 8/11 (después se va sola), los packs para comprar en la web y un botón de WhatsApp con el mensaje "Quiero comprar un pack 🛒 (vengo del test ATS)", para distinguir esos chats de las consultas. |
| 04/11 | **CV armados por Claude fuera de las listas del equipo**: un pack con pedido de "Armarlo yo" (cv_builds) ya no aparece en "Textos para el equipo" ni cuenta como "sin empezar" en Por prioridad ni en el Inicio. Se usó para pasar a Claude los 4 CV que Gustavo tenía sin empezar (#116 a #119). |
| 04/11 | **Panel del equipo: una institución en mayúsculas ya no corta los estudios**: en las secciones de lista (Formación, Cursos, Idiomas, Habilidades, etc.) una línea en mayúsculas pegada a la siguiente ("CENAFE" y abajo "2022") es parte de la lista, no un bloque nuevo ni un título en negrita. Si va sola con un renglón en blanco abajo, sigue tomándose como título. "Informática" se suma a los títulos de sección conocidos. |
| 04/11 | **Tablero del equipo: el adelanto del mes pasado ya cubierto se dice claro**: en "Tu próximo cobro" la línea del saldo anterior dice "que quedaban del adelanto del mes pasado" y, si los CV del mes ya lo cubrieron, aparece "✓ Ya cubriste el adelanto del mes pasado: no debés nada". Al 4/11 Gustavo cubrió los $24.000 que debía de octubre y Vale le debe $24.000. |
| 04/11 | **Saldo y límite de Meta, con la hora de la lectura**: savings_goal.meta_balance_at / meta_limit_at guardan cuándo se leyó Facturación (el panel al anotar el saldo de hoy, "Ya pagué y restablecí" y la tarea diaria, que ahora también anota el gasto del límite). meta-ads suma lo que se gasta en el resto de ese día (antes, un saldo anotado a la mañana se perdía el gasto de la tarde) y estima cada día con el mayor entre los presupuestos activos y el promedio de los últimos 3 días cargados (Meta gasta hasta 75% más que el presupuesto algunos días), así la alerta del límite llega a tiempo. |
| 08/11 | **Pago de Meta rechazado, en rojo en el panel**: savings_goal.meta_declined_usd guarda el saldo que Meta no pudo cobrar a la tarjeta (se anota a mano al verlo en Facturación, porque meta-ads supone que el cobro automático entró). La barra urgente lo muestra en rojo hasta que se toca "Ya pagué y restablecí", que lo borra. |
| 10/11 | **Páginas "Cómo y dónde postularte" que venden**: /empleos/[empresa] suma un botón arriba ("¿Tu CV pasa el filtro? Pedilo acá") y una sección #tu-cv con los packs Primer Empleo, Simple y Medium para comprar en la web, WhatsApp con el mensaje "Vengo de la guía de X" y, para quien prefiere hacerlo solo, la guía ATS y la de Portales. Manda ViewContent al píxel y cuenta el clic a WhatsApp, así las campañas de tráfico a estas páginas se pueden medir y reorientar. |
| 10/11 | **Bolsa de búsquedas /empleos**: página central con todas las empresas que tienen página propia (Aeropuertos, Starbucks, La Anónima), la cantidad de búsquedas abiertas de cada una leída en vivo de su portal y el total. Debajo, los packs para comprar en la web y las guías. Es el destino de la campaña de tráfico "Búsquedas abiertas". Va primero en /links y está en el sitemap junto con las páginas de cada empresa. |
| 10/11 | **Regalá un CV**: categoría `regalos` con `regalo-cv` ($35.000, CV moderno + CV ATS) y `regalo-primer-empleo` ($20.000), productos digitales sin e-books. Página /regalo (está en el menú de la home). En el carrito, los campos "¿Para quién es?" (obligatorio) y "Mensaje" viajan como extras de $0 del grupo `regalo`. Al pagarse, `get_gift_card(token)` habilita la tarjeta en /regalo/tarjeta?t=<download_token>, con el código REGALO-<número>, válido 6 meses, para mandar por WhatsApp o imprimir. ebook-mail le manda el link a quien compró sin cuenta; en Mi pedido y en el panel (Pedidos) aparece "ver la tarjeta". El canje se hace por WhatsApp: se carga el CV como pedido de $0 con la nota "Canje REGALO-N". |
| 10/11 | **Bolsa de búsquedas en los mails del test ATS**: los mails 2 y 3 suman un bloque con armadodecv.com/empleos. Quienes recibieron un solo mail (antes de la secuencia de 3) reciben una vez el mail "te junté búsquedas abiertas" (ats_checks.bolsa_sent_at), así nadie pasa de 3. La revisión de "ya compró" mira los pedidos de los últimos 45 días. |
| 11/11 | **Burger King en la bolsa de búsquedas**: /empleos/burgerking (también armadodecv.com/burgerking) lee en vivo las búsquedas de crew de su portal oficial (Genoma, bk-ar, el del botón "Empleo" de burgerking.com.ar), local por local. Va en /links y en el sitemap. El logo es un texto simple con el nombre. |
| 13/11 | **Saldo de Meta con estimado**: la tarjeta "Saldo de Meta" de Análisis usaba solo el último saldo anotado más el gasto cargado, así que se quedaba quieta si la carga diaria no corría. Ahora toma el cálculo de meta-ads (savings_goal.meta_status, cada 3 horas, el mismo de la barra urgente) y aclara cuántos dólares son estimados con los presupuestos. |
| 15/11 | **Páginas de call centers y fin de año**: /empleos/callcenters (TP, Konecta y Atento) y /empleos/findeano (supermercados, consultoras y Portal Empleo), también en armadodecv.com/callcenters y /findeano. Usan una fuente nueva de lib/empleos.ts, `links`, con los avisos revisados a mano (fecha en `checked`): hay que revisarlos antes de volver a promocionarlas. Imágenes de la semana del 16/11 en public/social/posts/2026-11-16 a 22. |
| 18/11 | **Páginas de shoppings y seguridad**: /empleos/shoppings (vendedores para las fiestas por zona, IRSA y avisos de Computrabajo) y /empleos/seguridad (vigiladores por zona, Securitas y requisitos de la Ley 12.297), con la fuente `links` revisada a mano el 18/11. También en armadodecv.com/shoppings y /seguridad. |
| 23/11 | **CV en otro idioma para el equipo y para Claude**: cuando el pack lleva el extra de idiomas (por ejemplo inglés), Claude escribe con los textos en español el mismo CV moderno y CV ATS traducidos (columna `translations` en cv_drafts, team_tasks y cv_builds; nunca la carta). Vale los revisa y corrige en Textos con Claude (o los pide con "Pedir la traducción a Claude"), viajan al equipo al asignar (no se puede asignar sin ellos) y Gustavo los ve como pestañas "CV moderno en Inglés" / "CV ATS en Inglés" con aviso de copiar también los títulos. "Armarlo yo" usa esas mismas traducciones en las páginas de idioma. También: el Pack Premium aparece en las páginas de empleos y en /promo. |
| 16/11 | **Formulario de datos propio** (reemplaza al formulario de Google): cada pedido tiene `armadodecv.com/datos/<token>` (tabla `client_forms`, funciones `client_form_*`, subida a `cv-sources/forms/<token>/`). "Pedir los datos" manda el link; la ficha del pedido muestra **Datos del cliente** (sin completar, empezado o recibido, "Copiar link" y "Ver datos" con archivos y "Copiar todas las respuestas"); un envío nuevo aparece en Hoy como **Datos recibidos**; Textos con Claude (CV y LinkedIn) se abre con las respuestas y el CV del cliente cargados; Mi cuenta muestra "Completar mis datos". Los archivos del formulario no se borran al asignar el CV (los usa el LinkedIn). Al enviarlo, a Vale le llega el aviso "📋 Datos recibidos" al celu (`notify-admin`, tipo `client_form`) |
| 17/11 | **Compartir archivos desde WhatsApp al panel** (Android): la app "Armado de CV - Admin" recibe archivos compartidos (CV en PDF o Word, fotos, notas de voz, chat exportado; `share_target` POST en `admin.webmanifest`). El service worker (`public/sw.js`) los guarda un momento en la caché `compartido` y abre el panel con "¿A qué pedido va?" (`components/admin/shared-files.tsx`): se busca el pedido de CV o LinkedIn por nombre, número o teléfono y los archivos se suman a los datos del cliente (`cv-sources/forms/<token>/whatsapp/`, los audios se transcriben solos) y a los borradores de Textos con Claude que ya existan. Compartir solo texto sigue abriendo Venta por WhatsApp. Si el service worker no estaba listo, `/admin/compartir` redirige y avisa que hay que compartir de nuevo. `client_form_save` conserva esos archivos cuando el cliente guarda su formulario |
| 18/11 | **Equipo y Claude**: Gustavo vuelve a tener acceso (`team_members.active`). Claude ya no arma en Canva cada CV al terminar los textos: en cada pack Vale elige Asignar (equipo) o Armarlo yo (Claude). **Tema temporal "Ciudad Neón"** en el panel del equipo (guiño a GTA 6, del 19 al 30/11), con cartel de bienvenida y aviso de versión nueva con el guiño. |
| 23/11 | **Pack Premium en las páginas de empleos y en /promo** (antes solo Primer Empleo, Simple y Medium). Carruseles de Burger King (111 locales) y la actualización de Aeropuertos (29 búsquedas). |
| 25/11 | **Búsquedas laborales como sección del sitio**: pestaña en el encabezado y primer botón del menú de la home en el celu, que lleva a `/empleos`, ahora **por sector** con filtros y el pedido del CV arriba (se probó una barra arriba de la home y se sacó). En /shoppings se quitó el aviso de Unicenter, que cerró. **Test ATS**: con menos de 85, la oferta muestra lo que se deja resuelto en el CV nuevo, suma el Premium y el Express. Respuestas automáticas de Meta "Links de búsquedas laborales" (comentarios y mensajes). |
| 26/11 | **Botón Reiniciar en cada pack** (material de otra persona cargado por error): borra textos, armado y tarea; si el equipo ya lo armó se puede pagar igual como "armado anulado" (`team_tasks.order_id` y `order_item_id` opcionales, migración `tarea_anulada`). Primer uso: pedido #158. |
| 26/11 | **Modificar venta también en pedidos de la web** (antes solo en las ventas por WhatsApp): sacar el Express, cambiar de pack o corregir el total, el nombre o el teléfono; el cliente ve el nuevo total en su pedido. No se puede si se pagó con tarjeta. Migración `modificar_venta_web`. Primer uso: pedido #184 (Primer Empleo sin Express, $20.000). |
| 27/11 | **Barra de pedido del CV en las páginas de búsquedas** (celu): reemplaza a la barra de Precios/Cómo comprar en `/empleos` y cada página de empresa, para convertir las visitas de los posts virales (shoppings: 110 mil personas, 200 a 280 visitas por día a /shoppings). |
| 27/11 | **/shoppings actualizado**: 10 avisos nuevos de Computrabajo (algunos de verano, hasta marzo; Mar del Plata, Rosario, Córdoba, Dot, Abasto, Unicenter), 26 en total; título "Trabajar en un shopping: fiestas y verano" y sin las fechas vencidas del 27/11. |
| 01/12 | **Trabajo personalizado en las ventas**: producto `personalizado` (categoría propia, nunca se muestra en la web) para cobrar trabajos fuera de los packs, con el monto y el detalle de qué fue (`order_items.detail`); lo piden `admin_record_sale` y `admin_update_whatsapp_sale_items`. Migración `venta_personalizada`. |
| 05/12 | **Botonera completa en los trabajos personalizados**: `personalizado` entra en `TEAM_PACKS` (constante `CUSTOM_WORK`), así que el pedido muestra formulario, Textos con Claude, Asignar y Armarlo yo. En Textos con Claude el campo pasa a "Qué hay que hacer" y viene cargado con el detalle de la venta. |
| 07/12 | **Página de heladerías y /shoppings actualizado**: nueva `/empleos/heladerias` (link corto `/heladerias`, sector Gastronomía, en el sitemap y en `/links`) con 21 avisos de Computrabajo de la última semana por zona y sus sueldos ($650.000 a $1.600.000). `/shoppings` pasa a los 45 avisos nuevos de la semana (Navidad, Reyes y verano; CABA, GBA e interior), revisados el 07/12. Carruseles e historias de la semana en `public/social/posts/2026-12-07` y `2026-12-10` y `public/social/historias/2026-12-07` a `2026-12-13`. |
| 07/12 | **Alertas de búsquedas**: formulario en `/empleos` y en cada página de búsquedas para recibir por mail las búsquedas nuevas por rubro y zona (bienvenida con las abiertas hoy, después una vez por semana como máximo y solo si hay nuevas), con WhatsApp opcional para ofrecer el CV. Tablas `job_alerts` y `job_openings`, funciones `job_alert_subscribe` / `job_alert_unsubscribe`, Edge Function `job-alerts` (cron cada 15 min), listado `/api/empleos`, sección en Panel → Test ATS y alertas, baja en `/baja?tipo=alertas` y política de privacidad actualizada. Migración `20261207180000_alertas_busquedas.sql`. |
| 08/12 | **Página del Parque de la Costa y sector Trabajo de verano**: nueva `/empleos/parquedelacosta` (link corto `/parquedelacosta`, en el sitemap, en `/links` y en las alertas) con las 7 áreas de la convocatoria de verano. Se postula por mail: cada área tiene un botón "Postularme" que abre un mail a la dirección de "Trabajá con nosotros" de su web oficial con el asunto listo. `/empleos` suma el sector "☀️ Trabajo de verano" arriba de todo. Logo oficial en `public/img/empresas/parquedelacosta.png`, carrusel en `public/social/posts/2026-12-09`. |
| 09/12 | **Carrusel "¿Nunca trabajaste? Estos 4 te toman igual este verano"**: Burger King, call centers, vigiladores y la fábrica de helados de Garín, con los avisos que hoy no piden experiencia (datos de las páginas de búsquedas, leídos el 09/12). Imágenes en `public/social/posts/2026-12-11`. |
| 09/12 | **Carrusel "Tu LinkedIn en 10 minutos"**: guía rápida (foto, titular, Acerca de, aptitudes, "Disponible para trabajar" y URL personalizada) que cierra con el Pack Premium ($65.000, incluye LinkedIn) y el perfil solo ($40.000). Imágenes en `public/social/posts/2026-12-13`. |
| 14/12 | **El portal de búsquedas y el test ATS, conectados**: 7 de cada 10 visitas entran por `/empleos` y casi ninguna llegaba al test (en el celu estaba a 12 pantallas de scroll y en `/empleos` no aparecía). Ahora el test es el primer botón de `/empleos` y de cada página de búsquedas, tiene una tarjeta debajo de los avisos (`components/ats-cta.tsx`), está en la barra de abajo del celu y en una pestaña del encabezado; al volver de "Postularme" aparece una vez por visita una tarjeta que lo ofrece (`after-apply.tsx`). En la home, dos accesos gratis lado a lado: test y búsquedas. En el resultado del test, WhatsApp con el puntaje escrito al lado de la nota (menos de 85) y, al final, las búsquedas y las alertas. El aviso de cookies es más chico en el celu (tapaba el botón principal). Las páginas con avisos cargados a mano dicen cuándo se revisaron. Panel → Test ATS y alertas: pasos de los últimos 7 días (eventos `postularme` y `test_empleos`, migración `pasos_portal_test`), filtro "Solo con WhatsApp sin escribir" en las alertas y mensaje nuevo que invita al test. Los mails de alertas también llevan al test. |
| 14/12 | **Carruseles del test ATS y del portal de búsquedas**: "94% de los CVs que analicé falla en lo mismo" (errores más repetidos entre las 202 personas que dejaron sus datos en el test, de `ats_checks.issues`) y "Más de 300 búsquedas en un solo link" (cantidades leídas el 14/12 en los portales oficiales). Imágenes en `public/social/posts/2026-12-15` y `2026-12-17`. |
| 14/12 | **Campaña del aguinaldo** (sin descuentos): carrusel "¿Cuánto te toca de aguinaldo?" (`public/social/posts/2026-12-16`), historia del viernes 18 (`public/social/historias/2026-12-18`) y anuncio de mensajes (`public/social/ads/2026-12-16`). En la web, `components/year-end-note.tsx` avisa en la home, en los packs de las páginas de búsquedas y en el resultado del test: "pedilo y mandame tus datos hasta el martes 22/12 y lo tenés antes de Año Nuevo" (4 días hábiles = 29/12; se oculta sola el 23/12). |
| 14/12 | **Anuncios del aguinaldo en Meta** (con el OK de Vale): en "Mensajes IG + WhatsApp" se publicó "Aguinaldo · Tu CV listo" en lugar de "Verano · Tu CV listo" (pausado: US$0,94 por chat contra US$0,31 del otro), se pausó la campaña "Alertas de búsquedas · Tráfico" (sin ventas) y "Mensajes" pasó de US$15 a US$19 por día hasta que la regla del viernes la baja a US$7 (el lunes vuelve a US$15). El anuncio promete entrega antes de Año Nuevo para quien manda sus datos hasta el 22/12: **hay que pausarlo el 23/12**. |
| 17/12 | **Carrusel Aeropuertos Argentina (3.ª actualización)**: "14 puestos en aeropuertos de todo el país" (27 búsquedas abiertas, 14 de auxiliar u operario en Ezeiza, Aeroparque, Bariloche, Salta, Jujuy, Posadas, Río Gallegos y Comodoro; datos de `job_openings` leídos el 17/12). Cierra con "Comentá LINK" (ya tiene respuesta automática). Ocupa el lugar del jueves 17 a las 21 h; el carrusel "Más de 300 búsquedas en un solo link" pasa al miércoles 23/12. Motivo: los carruseles de una empresa con búsquedas concretas llegan a 30.000–167.000 personas y los de consejos de CV, test ATS, LinkedIn y aguinaldo a menos de 5.000. Imágenes en `public/social/posts/2026-12-17` (generadas con HTML y Playwright, Montserrat, Nunito Sans y Cookie). |
| 17/12 | **Carrusel Starbucks para el verano** (viernes 18/12 21 h): "Busca baristas en 138 locales" (87 en CABA; API oficial api.genoma.work leída el 17/12). Dato: una sola postulación cubre varios locales. Cierra con "Comentá LINK". Se sacó lo de "un solo intento" del carrusel de octubre porque no se pudo volver a verificar. Motivo: diagnóstico del 17/12: los posts de consejos (14, 16 y 17/12) llegaron a menos de 1.000 personas, los de empresas con búsquedas a 13.000–121.000; además los anuncios de Meta se frenaron el 16/12 por el límite de gasto de US$50. Clave `starbucks2` en `como-y-donde.html`; imágenes en `public/social/posts/2026-12-18`. |
| 17/12 | **Meta, fin de semana del aguinaldo** (Vale: "hacé lo que sea necesario"): en Ads Manager se vio que "Mensajes" nunca se frenó (14–16/12: 224 chats a US$0,26; 30 días: 1.489 chats a US$0,29; el dato de Metricool del 16/12 estaba incompleto). El cuello de botella es pasar de chat a venta, no conseguir chats. Se apagaron las dos reglas "Finde" (restan y suman US$8, así que con el presupuesto en US$19 lo descuadraban) hasta el martes 22/12. El cambio de presupuesto a US$15 quedó sin publicar porque Meta exige pagar antes un saldo pendiente de US$74,87, y eso lo hace Vale. La respuesta automática a LINK no incluye Starbucks: editarla pide verificar identidad. |
| 17/12 | **Respuestas automáticas "Links de búsquedas laborales"**: la de comentarios suma Starbucks (armadodecv.com/starbucks). La de mensajes directos (máximo 500 caracteres) se reescribió con Starbucks, Aeropuertos, Parque de la Costa, Heladerías, Shoppings, Burger King y Todas; Vigiladores queda dentro de "Todas". |
| 17/12 | **Historias y reel para el fin de semana del aguinaldo** (pedido de Vale: tráfico y que se comparta): 3 historias (`historias-verano.html`): Aeropuertos 17/12 (21 búsquedas al 17/12 a la tarde, `public/social/historias/2026-12-17`), Starbucks 18/12 21:30 y venta con los precios de siempre 19/12 13 h. Reel "292 búsquedas laborales en un solo link" (`reel-portal.html` + `render-reel-portal.ps1`: capturas reales de la web a 540 px x2, con scroll y textos por paso; 23 s, sin audio) en `public/social/posts/2026-12-19`. El carrusel de Starbucks se corrigió a **138 locales y 87 en CABA**, que es lo que muestra la página (142 eran búsquedas: 4 cubren varias zonas); las imágenes pasan a `cyd-starbucks138-*`. |
| 18/12 | **Vender antes de Año Nuevo** (Vale: "hay que vender, hay que buscar estrategias"): el plazo "mandame tus datos hasta el martes 22/12 y lo tenés antes de Año Nuevo" se suma a los mensajes de WhatsApp listos del panel (Test ATS y alertas: 181 + 135 personas con WhatsApp sin escribir) y al mail de `job-alerts`, que ahora cierra con el botón "Quiero mi CV listo" a los packs de la web. La fecha vive en `lib/year-end.ts` (y copiada en `job-alerts`); todo se apaga solo el 23/12. Carrusel La Anónima verano (`laanonima2`, 33 búsquedas al 18/12) para el lunes 21/12 21 h e historias "Mañana / Hoy es el último día" (21 y 22/12). |
| 18/12 | **Meta al día**: con el saldo pago y el límite restablecido por Vale, se publicó el presupuesto de US$15 por día en "Mensajes" (era 19). Las reglas "Finde" siguen apagadas hasta el martes 22/12. Del 11 al 17/12: 331 chats a US$0,28 cada uno y 2–3% terminan en venta (en noviembre, 5–6%): el problema es el seguimiento por WhatsApp, no los anuncios. "Aguinaldo · Tu CV listo" no trajo chats; se pausa el 23/12. |
| 18/12 | **Toyota parte 2 y petróleo** (Vale: no repetir siempre las mismas empresas): dos páginas nuevas, `/empleos/toyota` y `/empleos/petroleo` (links cortos `/toyota` y `/petroleo`, en el sitemap, `/links`, las alertas y el sector nuevo "Industria y petróleo"). Toyota se lee en vivo de su portal Workday (`kind: workday`, solo Zárate y Martínez): al 18/12 tiene 5 búsquedas, todas para profesionales; cuando aparezca una de operarios sale sola por mail a quien se anotó. Petróleo: cursos gratis del Instituto Vaca Muerta (ivm.ar, inscripción 2027 en la segunda quincena de enero) y portales de PAE, Tecpetrol, YPF y Pluspetrol; `ivmEnrollment()` suma la inscripción cuando ivm.ar deja de decir que está cerrada. Carruseles `toyota2` (viernes 18/12 21 h, en lugar de Starbucks) y `petroleo` (lunes 21/12 21 h, en lugar de La Anónima), con sus historias. |
| 18/12 | **Lectura del portal de Toyota**: a veces fallaba desde Vercel y la página quedaba sin búsquedas. Ahora reintenta una vez, y `/api/empleos` devuelve `errors` con el motivo de cada portal que no se pudo leer. La función `job-alerts` (versión 5) ya nombra a Toyota y Petróleo en los mails. |
| 18/12 | **Respuesta automática a "LINK" en comentarios**: suma Toyota (armadodecv.com/toyota) primera en la lista. La de mensajes directos no cambió: está en 496 de 500 caracteres y "Todas" ya lleva a Toyota. Falta sumar Petróleo antes del lunes 21/12 a las 21. |
| 19/12 | **Textos de CV: otra vez máximo 3 experiencias**. Desde el 16/12 la tarea de la nube tenía un prompt resumido que había perdido esa regla y los textos salían con 5 o 6. Se repuso el master prompt de Vale (3 experiencias más relevantes en moderno y ATS, orden cronológico, fechas, carta, formato de las traducciones) y un control que cuenta las experiencias antes de guardar. En LinkedIn siguen yendo todas. |
| 20/12 | **Búsquedas de respaldo**: el portal de Toyota a veces frena las lecturas de Vercel (error 429) y la página salía vacía. Ahora, si un portal no responde, las páginas de `/empleos` muestran las últimas búsquedas que guardó `job-alerts` (hasta 3 días de antigüedad), con la función de base `last_openings`. `/api/empleos` sigue avisando el error y no usa el respaldo, para que las alertas no tomen como nueva una lectura vieja. |
| 20/12 | **Publicaciones desde el planificador de Meta**: Metricool llegó al tope del plan gratis y desde el 18/12 12 h no salió nada ("You have reached your Metricool account limit"). Hasta que se renueve el cupo se programa en Meta Business Suite, solo Instagram, y lo mismo queda en borrador en Metricool para que no salga doble. Toyota parte 2 se publicó el 20/12 11 h (Vale: "lo antes posible") con una historia nueva, "¿Querés tu CV para Toyota?" (`historias-verano.html?n=8`, `public/social/historias/2026-12-20/toyota-whatsapp.png`): los 3 packs numerados y un botón que abre WhatsApp con el mensaje ya escrito para elegir 1, 2 o 3. Programado: historias 20/12 16 h (venta) y 21:30 (Toyota), 21/12 13 h (último día) y 21:30 (petróleo), 22/12 11 h (último día); carrusel de petróleo 21/12 21 h. Todas las historias llevan sticker con link (utm_medium=historia). |
| 20/12 | **Respuesta automática a "LINK" en comentarios**: suma Petróleo (armadodecv.com/petroleo) debajo de Toyota, aprobado por Vale, antes del carrusel del 21/12 a las 21 h. |
| 20/12 | **Anuncio nuevo "Tu CV listo para enero: mandame 1, 2 o 3"** (preparado, todavía sin activar): `anuncio-elegi-123.html` + `render-anuncio-elegi-123.ps1`, piezas en `public/social/ads/2026-12-21` (feed e historia, PNG y MP4). Sin empresas ni fecha límite. Plan a aprobar por Vale: conjunto aparte con US$5 por día durante 3 días y "Mensajes" en US$10 (total US$15), después de restablecer el límite; se compara contra US$0,46 por chat. No se promociona el carrusel de Toyota: en octubre ese tipo de promoción dio chats a US$0,06–0,08 pero no subió las ventas. |
| 23/12 | **Revisión de anuncios y publicaciones**: se pausó "Aguinaldo · Tu CV listo" en Meta (prometía entrega antes de Año Nuevo hasta el 22/12). Queda activo solo el anuncio principal de "Mensajes IG + WhatsApp", a US$9 por día. El carrusel del portal que quedaba en Metricool (23/12 21 h) pasó a borrador: repetía empresas. En Meta no hay nada programado después del 22/12. |
| 23/12 | **Respuesta automática a "CV" en mensajes de Instagram** (aprobada por Vale): automatización "Palabra clave CV (DM)", con los packs 1, 2 y 3 y el WhatsApp. Faltaba: la respuesta a "LINK" termina en "Escribime CV y arrancamos" y nadie contestaba. La "Respuesta automática" de bienvenida y las "Preguntas frecuentes" están apagadas. |
| 23/12 | **Fiestas, reglas y carrusel de enero**: placas nuevas en `avisos-fiestas.html` + `render-avisos-fiestas.ps1` (salida en `public/social/posts/2026-12-24-fiestas`: fiestas feed e historia, reglas para WhatsApp y en 2 placas para el feed; mismas condiciones que `/terminos`). Regla de Vale: 24, 25, 31/12 y 1/1 se toman pedidos sin entregas; se empiezan el lunes 28/12 y el lunes 4/1. Carrusel `enero27` ("Qué hacer esta semana para conseguir trabajo en enero", sin empresas) en `2026-12-28-enero`. Programado en Meta, solo Instagram: historia de fiestas 24/12 10 h, placa de fiestas 24/12 11 h, historia "Tu CV listo para enero" 26/12 11 h, carrusel 28/12 21 h. Se borraron de Metricool los 8 repetidos. |
| 24/12 | **24 y 31 de diciembre no laborables**, igual que el 25 y el 1/1 (pedido de Vale): se sumaron a `lib/holidays.ts` y a la tabla `holidays` (migración `20261224150000`). Las fechas de entrega del panel, la racha del equipo y el resumen diario los saltean; se siguen tomando pedidos. |
| 27/12 | **Respuestas automáticas de Instagram sin repetidos** (pedido de Vale): la regla "Palabra clave CV (DM)" del 23/12 también saltaba con los botones del anuncio que dicen "CV", y la persona recibía dos respuestas. Ahora se activa con `pack`, `mi cv`, `el cv`, `info` y `precio`. "LINKEDIN (DM)" cambió `linkedin` por `mi linkedin`. Las dos de "Links de búsquedas laborales" ahora invitan a escribir PACK, y la de comentarios cambió `aplicar` por `links`. "Comentarios que piden info" cambió `cuánto sale` por `cuanto sale`. Si alguien toca varios botones del anuncio, cada botón sigue contestando por su cuenta. |
| 27/12 | **Calendario de enero** (propuesta): carruseles e historias en [calendario-enero-2027.md](calendario-enero-2027.md). |
| 27/12 | **Página y carrusel de Decathlon** (aprobados por Vale): `/empleos/decathlon` (link corto armadodecv.com/decathlon) lee en vivo la página de la marca en el portal de Grupo One (`hiringroomBrand` en `lib/empleos.ts`, HiringRoom con `brand`). Carrusel de 7 placas para el miércoles 30/12 a las 21 h (clave `decathlon` de `como-y-donde.html`) e historia a las 21:30 (`historia-decathlon.html`), en `public/social/posts/2026-12-30-decathlon`. En los mails de alertas el nombre sale en minúscula hasta la próxima publicación de `job-alerts`. Carrusel e historia quedaron programados en el planificador de Meta (solo Instagram, historia con enlace a armadodecv.com/decathlon) y verificados el 27/12. El 28/12 Vale aprobó adelantarlo: Decathlon sale el lunes 28/12 a las 21 h (historia 21:30) y los tips de enero pasan al miércoles 30/12, porque las búsquedas alcanzan a mucha más gente que los tips. |
| 27/12 | **"Mandame PACK" en lugar de "Mandame CV"** en la placa 7 del carrusel del lunes 28/12, porque "CV" solo ya no tiene respuesta automática. |
| 28/12 | **Página y carrusel de Trabajo de temporada** (aprobados por Vale): `/empleos/temporada` (link corto armadodecv.com/temporada), con 36 avisos de Computrabajo revisados uno por uno el 28/12 (22 de cajero/a o repositor/a), por zona. Es una lista a mano: revisarla antes de volver a promocionarla. Carrusel de 7 placas para el miércoles 30/12 a las 21 h (clave `temporada27` de `como-y-donde.html`) e historia a las 21:30 (`historia-temporada.html`), en `public/social/posts/2026-12-30-temporada`. Los básicos de hoteles y gastronomía son del acuerdo UTHGRA-FEHGRA del 16/12, pendiente de homologación. El carrusel "5 pasos para llegar a enero" pasa a borradores en Meta. `job-alerts` todavía no tiene el nombre `temporada` (ni `decathlon`) para los mails. |
| 28/12 | **Página y carrusel de KFC** (aprobados por Vale): `/empleos/kfc` (link corto armadodecv.com/kfc), con los 31 avisos de locales leídos uno por uno en el portal oficial de DEGASA (`degasa.pandape.computrabajo.com`), incluido el programa de primer empleo para 16 y 17 años. Es una lista a mano: revisarla antes de volver a promocionarla y no sumar los "20 puestos" de cada aviso, porque la búsqueda es continua. Carrusel de 7 placas para el martes 29/12 a las 21 h (clave `kfc` de `como-y-donde.html`) e historia a las 21:30 (`historia-kfc.html`). Imágenes en `public/social/posts/2026-12-29-kfc`. Programados y verificados en el planificador de Meta, solo Instagram. El programa de 16 y 17 años va fijo arriba con `group.first`. |
| 28/12 | **Mails de alertas:** `job-alerts` (versión 6) ya nombra bien a Decathlon, Trabajo de temporada y KFC. Al sumar una página nueva a `lib/empleos.ts`, agregarla también en `PAGES` de esa función y publicarla. |
| 28/12 | **Más interacción** (aprobado por Vale): los carruseles programados de Decathlon (28/12), KFC (29/12) y temporada (30/12) ahora piden "Comentá LINK y te lo mando", porque en 60 posteos eso trajo 3,6 comentarios cada 1.000 personas y las preguntas de opinión casi nada. La respuesta automática a "LINK" en comentarios suma armadodecv.com/kfc, /decathlon y /temporada. Fondos para 3 encuestas en historias (`historias-encuestas.html`, `public/social/historias/2026-12-29-encuestas`): el sticker de encuesta lo agrega Vale desde el celular, el planificador de Meta no lo tiene. |
| 28/12 | **Reels de la entrevista en Digitalizadas+**: "¿Hay que poner que tenés hijos?" (publicado el 28/12), "Esto no te lo enseñan en el colegio" (programado 7/1 21:00) y "Un error que veo seguido en los CV" (programado 11/1 21:00). Valeria borró la primera versión por la portada y aprobó las nuevas, hechas con sus fotos de publicidad. Solo en Instagram, con portada propia y una pregunta para debatir en la descripción. Fuentes en `armado-de-cv-ebooks/contenido/entrevista-digitalizadas` (`reels.js` cortes y subtítulos, `capas.ps1`, `armar.pl`, `portada.html` + `portadas.ps1`); los videos no van al repo. |
| 28/12 | **"Por desbloquear" en el panel del equipo** (pedido de Vale): quien arma los CV ve cuántos vienen antes de que se los asignen (ver 2.7). Ya lo ve Gustavo (solo nombre, pack y número) y, además de la lista, arriba hay un renglón "N por desbloquear · Ver" a la vista en celu, tablet y compu. |
| 28/12 | **Reportar errores y Kenshin en el panel del equipo** (pedido de Vale): botón para reportar un error en un texto, que Vale corrige desde Equipo sin reasignar el CV; Kenshin reemplaza a Freddie (dibujo, fondo, frases y festejo propios, sin arte del animé) y un cartel de novedades se muestra una vez por dispositivo (`PanelNews`). |
| 28/12 | **Panel del equipo en el celu**: las pestañas "Para hacer · Este mes · Mis meses" se reparten el ancho (salía una barra de desplazamiento) y "N por desbloquear" entra en un renglón. |
| 28/12 | **Página y carrusel de DOTA** (tapa "Cómo entrar a trabajar en DOTA", elegida por Vale; publicado en Instagram el 28/12 a las 19:21, y la respuesta automática de "LINK" en comentarios ya suma armadodecv.com/dota): `/empleos/dota` (link corto armadodecv.com/dota), con 10 avisos del portal oficial (`dota.pandape.computrabajo.com`) leídos uno por uno el 28/12, separados en "Sin registro profesional" (inspectores), oficios y con licencia D3 o D22. El portal deja a la vista 262 avisos, muchos viejos: solo se listan los que Computrabajo también muestra activos. Es una lista a mano: revisarla el día que salga el post. Carrusel de 7 placas (clave `dota` de `como-y-donde.html`), historia (`historia-dota.html`) y texto en `public/social/posts/2026-12-28-dota`. `job-alerts` suma DOTA en `PAGES`. Historia publicada el mismo día. Para no pisarse, el carrusel y la historia de Decathlon pasaron al lunes 4/1 (21 h y 21:30), sin las fechas de fiestas. |
| 29/12 | **Respuestas automáticas a comentarios que preguntan** (aprobado por Vale): "LINK" y "Info / Me interesa" mandan ahora el mismo mensaje corto, con los links de DOTA, KFC y todas las búsquedas, y cierran con una pregunta (1 primer trabajo, 2 tengo CV y no me llaman, 3 ya lo tengo), porque 85 de unos 111 chats desde el lunes terminaban en la respuesta automática. Antes, "Info" mandaba precios sin el link del post. Cada post nuevo con "Comentá LINK" necesita su línea en las dos (temporada 30/12, Decathlon 4/1). Los 1 y 2 se contestan a mano. |
| 29/12 | **Historia "Empezá enero con tu CV listo"** (aprobada por Vale, publicada el 29/12 en Instagram con botón a WhatsApp): pedidos con datos hasta el 30/12 se empiezan antes de Año Nuevo. Imagen en `public/social/historias/2026-12-29-cierre`, fuente `historia-cierre-anio.html`. |
| 29/12 | **Respuesta automática de mensajes privados al día** (aprobada por Vale): "Links de búsquedas laborales (mensajes)" tenía una lista vieja y saltaba también con "LinkedIn", porque contiene "link". Ahora manda el mismo mensaje que los comentarios (DOTA, KFC, todas y la pregunta 1, 2 o 3) más "¿Preguntabas por LinkedIn? Decime y te cuento". El 30/12 a las 18 la tarea programada `link-temporada-30-12` suma el link de temporada en las tres respuestas. |
| 29/12 | **Formulario de datos con link fijo** (`armadodecv.com/datos`): el mismo link para todos, sin cargar el pedido antes, para dejar de copiar y pegar desde el formulario de Google. Lo que llega aparece en Pedidos y se une a un pedido o se convierte en venta. Tabla `open_forms`; migración `20261229170000`. De paso, en el celu la fila del equipo de cada pedido baja de renglón (ensanchaba la página y cortaba las ventanas). |
| 29/12 | **Panel nuevo** (aprobado por Vale sobre ejemplos): crema y fucsia en degradé con modo oscuro propio, botones más chicos, menú por áreas (a la izquierda en la compu, barra flotante en el celu), ambiente según el personaje (Sakura, Inuyasha o Serena) en movimiento, **Tu lista de hoy** en Inicio, Pedidos en renglones con la ficha al lado, pasos e historia de cada pedido, **Pedir opinión** con fecha, y en Equipo el resumen del trabajo y **Avisarle** por los CV sin empezar. `vale-cheer.tsx` pasó a `characters.tsx` y `team-presence.tsx` a `team-activity.tsx`; la ficha del pedido salió a `order-detail.tsx`. Migración `20261229200000`. |
| 29/12 | **Solapa Formulario, etapas a la vista y más pétalos** (pedido de Vale): `components/admin/form-admin.tsx` edita el formulario de datos con borrador, vista previa y publicación (tabla `form_versions`, migración `20261229210000`; la página y la vista previa usan las mismas piezas, `components/data-form.tsx`). Las etapas de Pedidos pasan a un tablero con todas las cantidades (`stage-tabs.tsx`) y las solapas chicas del panel comparten formato (`Segmented`). En la compu caen más pétalos, hojas y estrellas, según el tamaño de la pantalla. Los datos recibidos sin pedido se pueden borrar para siempre, con sus archivos. |
| 29/12 | **Condiciones en el formulario de datos** (pedido de Vale): recuadro "Antes de empezar" y casilla obligatoria para aceptar las condiciones y los términos antes de enviar. Se guardan la fecha y el texto aceptado (`terms_at`, `terms_text`; migración `20261229220000`) y se ven en "Ver datos". El texto se edita en Panel → Formulario. Los términos suman el horario de atención y que la demora depende de responder rápido. |
| 29/12 | **Panel del equipo con el formato nuevo** (pedido de Vale): saludo con el paisaje y los colores de Kenshin, Snake o Ezio, fondo en movimiento con pausa, modo oscuro de cada uno, contadores en tarjetas, solapas y botones parejos, y cartel de novedades. Los paisajes pasan a `components/scenes/`, compartidos con el panel de Vale. Se retira el código de Ciudad Neón (terminó el 30/11). |
| 29/12 | **Pagos en secciones** (pedido de Vale): los pagos y adelantos del equipo pasan de una lista larga a secciones con subtotal que se abren al tocarlas. En "Mis meses" los montos ya no se salen de su recuadro. El personaje Musgo se probó y se sacó el mismo día. |
| 29/12 | **Ficha del pedido a lo ancho** (pedido de Vale): si hay hasta tres pedidos en pantalla, van en una fila arriba y la ficha ocupa todo el ancho en dos columnas, sin barra propia; si es uno solo buscado, va directo la ficha. |
| 29/12 | **Formulario: vista previa en grande** (pedido de Vale): la página ocupa la mayor parte de la pantalla, a tamaño real, con botón Compu / Celu; la edición queda en una columna a la izquierda. |
| 29/12 | **Menos pétalos** (pedido de Vale): en los dos paneles flota la mitad, cada toque suelta 3 en vez de 8, duran la mitad, los festejos sueltan la mitad y el dedo o el mouse los empuja más suave. |
| 29/12 | **El formulario pide según el pack** (pedido de Vale): cada pregunta tiene sus packs (`packs` en `lib/form-setup.ts`, reemplaza a `when`) y se cambian en Panel → Formulario. Primer Empleo ya no nombra foto ni colores y no obliga a poner experiencia; los colores pasan a una pregunta propia de los packs con CV moderno. Los textos generales sirven también para quien compra solo LinkedIn. En "Ver datos" se lee todo lo que respondió, aunque después se saque del pack. |
| 29/12 | **Etapa "Falta LinkedIn"** (pedido de Vale): los pedidos con el CV entregado y el LinkedIn pendiente salen de "Entregados" y tienen etapa propia (`linkedin` en `lib/order-stages.ts`), etiqueta, sexto paso en la ficha, mensaje de WhatsApp para coordinarlo y lugar en "Tu lista de hoy". Se puede arrastrar hacia y desde ahí. En los pedidos con LinkedIn, el botón principal pasa a ser "CV entregado, falta LinkedIn", y uno marcado completo por error se recupera desde Más opciones. La opinión se pide recién con el pedido completo. |
| 30/12 | **Link de temporada en las respuestas automáticas** (aprobado por Vale): las dos de comentarios ("LINK" e "Info / Me interesa") y la de mensajes privados suman "🌞 Temporada: armadodecv.com/temporada" arriba de DOTA, antes del posteo de las 21. El resto del mensaje queda igual. La de mensajes privados va por 466 de 500 caracteres: para sumar Decathlon (4/1) queda muy poco lugar. |
| 31/12 | **Decathlon y "linck" en las respuestas automáticas** (aprobado por Vale): las dos de comentarios y la de mensajes privados suman "🏃 Decathlon: armadodecv.com/decathlon" arriba de todo, antes del posteo del 4/1. En la de mensajes sale la línea de LinkedIn para que entre (queda en 458 de 500 caracteres). Como cada respuesta a comentarios admite 10 palabras y las dos estaban completas, se creó "Links: linck y línk (comentarios)" con el mismo mensaje: al sumar una empresa nueva ahora se actualizan **cuatro**. Se volvió a activar "Palabra clave PRIMER (DM)", que contesta el botón "Es mi primer trabajo" del anuncio. |
| 31/12 | **Comentarios ofensivos**: las respuestas automáticas solo saltan con sus palabras clave, y Meta no permite excluir palabras ni personas. En Business Suite el menú de un comentario de Instagram solo ofrece "Eliminar" (sin vuelta atrás). Las críticas sin insulto se dejan. |
| 1/1 | **"LinkedIn" ya no dispara los links de empleo** (aprobado por Vale): en la respuesta automática de mensajes privados "Links de búsquedas laborales (mensajes)" la palabra clave "link" pasó a ser "el link", porque también saltaba con "LinkedIn". Quedan: shopping, postular, búsquedas, busquedas, el link. Quien escriba solo "link" por privado no recibe los avisos, y "el LinkedIn" todavía puede dispararla. Las de comentarios siguen igual. |
| 2/1 | **Los textos ya no se pierden al sacar una asignación**: al asignar, el panel borraba el borrador y dejaba los textos solo en la tarea del equipo; al sacarla, se borraban con ella. Ahora el borrador y el material del cliente quedan en el pedido, y un trigger en la base (`team_task_texts_back`) devuelve los textos de la tarea, con sus correcciones y la nota, listos para asignar de nuevo. Reiniciar los sigue borrando a propósito. Migración `20270102120000_textos_no_se_pierden`. |
| 2/1 | **Marketing** (pestaña nueva, `components/admin/marketing-admin.tsx`, `marketing-calendar.tsx` y `lib/marketing.ts`): reporte diario por agente, propuestas para aprobar, pedidos y calendario de publicaciones. Control diario en la base, dos tareas programadas de Claude y aviso a las 9:15 (ver 3.3). Migración `20270102150000_marketing_equipo`. |
| 2/1 | **Carrusel "¿Primer trabajo? Todo esto ya cuenta como experiencia"** (placas y texto aprobados por Vale; 8 placas en `public/social/posts/2027-01-04-primer-trabajo`): programado en Meta para el lunes 4/1 a las 21:00, en lugar de Decathlon, que pasó a Borradores con su historia eliminada porque en el portal oficial solo quedaban Abasto y la base de talento. Plantilla: clave `primerexperiencia` de `como-y-donde.html`. |
| 2/1 | **Decathlon sale de las respuestas automáticas** (aprobado por Vale): las cuatro (tres de comentarios y la de mensajes privados) arrancan ahora con Temporada, y siguen DOTA, KFC y todas las búsquedas. La página `/empleos/decathlon` sigue en la web. |
| 2/1 | **Lo que tiene el equipo también está En proceso**: en Pedidos, los CV asignados aparecen en "En proceso" (además de "En el equipo"), después de los de Vale y con el nombre de quién los arma. Asignar un pedido que estaba "Esperando al cliente" termina la pausa y suma esos días al plazo (`20270102190000_asignar_reanuda_el_pedido.sql`). |
