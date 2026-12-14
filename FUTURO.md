# Ideas pendientes — Horas Excelia

Este es **el sitio donde se apuntan las ideas**: cosas que se han pensado pero
no se han hecho todavía. No es una lista de tareas ni tiene prioridades; es
memoria, para que una idea no se pierda entre dos tandas de cambios.

**Cómo usarlo**
- Una idea, un apartado con `## `.
- Decir *qué* se quiere y, sobre todo, *por qué*. El cómo puede cambiar.
- Cuando algo se hace, se **borra de aquí** y se documenta en `CLAUDE.md`.
  Este fichero solo guarda lo que sigue vivo.

---

## Revisión de coherencia visual con el mapa

Atlas ampliado el 24/10/2026 en docs/visual-map/, después de aprobar Ángel el formato del piloto. Las áreas y paneles inventariados tienen capturas y rutas; los archivos de energía sin entrada visible y los selectores del navegador quedan identificados.

Revisión de las 150 capturas realizada el 25/10/2026 en docs/visual-map/review/: 13 casos priorizados con ejemplos y maquetas sin aplicar. Pendiente revisar con Ángel y ejecutar las correcciones acordadas, empezando por la superposición de Tareas y las reglas solicitadas para alarmas de ocurrencias iniciadas y recuperaciones anteriores. Las propuestas incluyen acceso a alarmas con texto/estado, ficha de eventos grandes y comienzo por media casilla según la hora. La generación no clasifica automáticamente el aspecto ni autoriza rediseños. Mantener la actualización por escenas y dependencias con Edge oculto y datos ficticios. La norma está en docs/DEVELOPMENT.md; uso y límites en docs/visual-map/README.md.

## 1. Envío automático de correos con N8N

Hoy el correo semanal se genera y se envía a mano desde Outlook. La idea es que
la app haga un `POST` a un webhook de N8N con el JSON de la semana, que N8N
componga el correo y lo mande a `TO` y `CC`, y que la semana quede marcada como
enviada sola.

**Por qué**: es el único paso del flujo semanal que sigue siendo manual.

**A tener en cuenta**: hoy `sendEmail()` marca la semana como enviada nada más
abrir Outlook, sin saber si el correo salió. Con N8N sí se podría saber, así que
el marcado debería pasar a depender de la respuesta del webhook.


## 2. Detalle seguros en Gastos del hogar

Añadir una sección «Detalle seguros» que permita ver de un vistazo los seguros
vigentes y consultar el histórico de los que se han tenido contratados.

Cada seguro incluiría: medio o canal de contratación, precio, resumen de
coberturas en texto, vigencia, comentarios, persona de contacto (por ejemplo,
Ana de Rastreator), teléfono del seguro y enlace a su web o aplicación.
Ángel lo recordó el 14/12/2026 y añadió: gasto (anual o mensual) y forma de pago.

## 3. Categorías múltiples y filtros de cumpleaños — implementado en v425

Disponible en Cumpleaños → Lista → Clasificar personas. Permite marcar personas por categoría, buscar y trabajar solo con quienes aún no están clasificados.
Cada persona podrá pertenecer a varias categorías y se podrán crear categorías
adicionales a las predeterminadas.

Categorías iniciales: Amigos Oviedo, Amigos baile, Amigos Moco, Amigos master,
Familia cercana, Familia, Familia Celia, Amigas Celia, Amigos Carrera,
Amigos en Madrid, Amigos Guadalupe, Mejores amigos, Amigos Villa, Amigos,
Amigos extranjeros y Otros.

La lista de cumpleaños permitirá filtrar por una o varias categorías con
criterio inclusivo: categoría A **o** B, no exigir pertenecer a A **y** B.

## 4. Tipo de viaje con símbolo (propuesta del 14/12/2026, a valorar)

Poder etiquetar cada viaje con un tipo: playa, cultural, esquí, con amigos,
romántico, despedida de soltero, etc. Cada tipo tendría su símbolo dibujado:
- En los calendarios de 1 mes y 4 meses, el símbolo iría junto al título de la barra.
- En el Calendario Anual, donde el título no cabe, se vería solo el símbolo.
Debería ser un valor opcional del evento (compatible con backups anteriores) y
reutilizar los símbolos dibujados existentes donde ya los haya.
