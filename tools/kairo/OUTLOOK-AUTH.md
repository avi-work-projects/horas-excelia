# Reingreso de Outlook con secreto privado

Preparado el 29/10/2026 para el Chromium privado existente de Kairo. Reutiliza
ese perfil y el bloqueo de las operaciones de horas. No abre otro perfil ni
crea, actualiza, programa o envía mensajes.

## Introducir o sustituir la contraseña

En una ventana propia de PowerShell del mini, ejecutar directamente SSH (funciona
también cuando Windows no permite ejecutar archivos `.ps1`):

```powershell
ssh -t kairo 'sudo $HOME/gestify-outlook/hours-venv/bin/python /usr/local/libexec/gestify-outlook-secret --config $HOME/gestify-outlook/hours.json'
```

`kairo` es un alias de `~/.ssh/config` en el equipo local: usuario, clave y
`HostKeyAlias` viven allí, fuera del repositorio público. El comando conecta por
SSH con la clave existente y abre un terminal en Kairo.
Pide la contraseña dos veces mediante `getpass`: no se muestran caracteres.
No pegarla en el chat ni añadirla al comando. No se transmite a Gestify.
`sudo` utiliza la configuración ya existente del propietario.

La utilidad instalada `/usr/local/libexec/gestify-outlook-secret` envía el valor
directamente por stdin a `systemd-creds encrypt --with-key=host`. Guarda solo
el cifrado, con modo 600, en
`/etc/credstore.encrypted/gestify-outlook-password`. El secreto no pasa por
argumentos, variables de entorno, código, logs ni archivos intermedios en claro.
La clave del host la administra systemd; una reinstalación sin ella requiere
volver a introducir la contraseña.

Guardar el secreto habilita y arranca `gestify-outlook-auth.service`. Se usa
`LoadCredentialEncrypted`, con el proceso ejecutándose como el usuario propietario; systemd
entrega la credencial en su directorio privado de ejecución. El servicio y el
provisionador desactivan los volcados de memoria.

Una sesión ya autenticada no se cierra para validar la contraseña. El valor se
utiliza cuando haga falta volver a entrar. Por tanto, «guardada» acredita el
almacenamiento, no una comprobación de contraseña contra Microsoft.

## Qué hace el recuperador

- Observa cada 15 segundos el estado local del navegador mediante CDP en
  loopback. No navega por carpetas ni hace un barrido del correo.
- Identifica la pestaña dedicada de Outlook y conserva su identidad entre
  redirecciones; ignora otras pestañas antiguas de pruebas de acceso. Varias
  pestañas de buzón o una pantalla no reconocida requieren revisión.
- Solo introduce el secreto en formularios reconocidos de Microsoft, para la
  cuenta configurada. Conserva la sesión cuando Microsoft ofrece esa opción.
- Reconoce el selector «Usar mi contraseña» / «Use my password». Elegir ese método
  no rellena datos hasta que el formulario acredite la cuenta configurada.
- Si Microsoft deriva primero a su selector de clave de paso, utiliza una vez
  su control Atrás para ofrecer los métodos alternativos. No responde al QR ni
  al desafío. Solo reconoce las rutas Microsoft `/common/bridge/fido` y
  `/common/fido/get`; las comprobaciones de MFA tienen prioridad.
- Reserva el intento en `auth-status.json` antes de interactuar. Un reinicio,
  una interrupción o un estado corrupto no autorizan repetir la contraseña.
- Contraseña rechazada, MFA o pantalla desconocida dejan una pausa persistente.
  Cambiar explícitamente el secreto permite un intento nuevo. Un MFA pendiente
  se mantiene detenido; nunca se introducen códigos ni se aprueban solicitudes.
- Reconocer de nuevo el buzón de la cuenta correcta elimina la pausa. Los
  trabajos de correo que hayan fallado se vuelven a conciliar desde Gestify;
  no se repiten escrituras por recuperar el acceso.

El bloqueo se comparte con el lector y el escritor de horas. Si hay una
operación usando Chromium, el recuperador espera a otra observación.

## Aviso de MFA y límites

Home muestra «Microsoft pide MFA» y explica cómo completar la confirmación.
El estado se conserva en Kairo aunque Gestify esté cerrado. Se consulta al
entrar/volver a la app, al comprobar acceso y tras un trabajo fallido. Mientras
la comprobación está en curso se sigue su progreso con un sondeo acotado.
Desde v520 no hay sondeo periódico permanente. Estas consultas leen un archivo;
no revisan las facturas, programaciones ni el buzón.

El aviso es de la interfaz de Gestify, no una notificación push con la app
cerrada. Para completar MFA, utilizar Authenticator y, si hace falta, la sesión
de Outlook de Kairo mediante el visor ya existente. Desde v520 «Comprobar acceso»
solicita una revisión al recuperador mediante POST `/auth-check`, protegido por
propietario, Host, origen y JSON exactos. Las peticiones pendientes se reúnen
durante un máximo de 90 segundos. El botón muestra progreso y resultado.
Una pausa antigua por pantalla desconocida puede continuar si la pantalla actual
ya es reconocida; no libera una pausa de MFA ni una contraseña rechazada.

Excelia/Microsoft pueden exigir MFA, cambiar el método de acceso o revocar la
sesión. El secreto facilita el primer factor; no garantiza acceso perpetuo.
Las pantallas nuevas se detienen para revisión.

## Desactivar y eliminar el secreto

```powershell
# Desde la raíz del proyecto:
& .\tools\kairo\set-outlook-secret.ps1 -Remove
```

Detiene y deshabilita el recuperador y elimina el cifrado. Conserva el perfil
de Chromium, los correos y las bases de Kairo.

## Validación de preparación

Pruebas de transiciones y privacidad; formularios reales de un Chromium
separado, con todas las peticiones interceptadas y datos ficticios; cifrado y
entrega de una credencial sintética mediante systemd en Kairo.

El 29/10/2026 se validó también el primer reingreso real: el propietario introdujo
el secreto por SSH; se cerró una solicitud antigua de clave de paso caducada y se
seleccionó el método de contraseña. Tras verificar el formulario de la cuenta,
se autorizó un único intento del recuperador. El buzón y el estado `ready`
confirmaron el acceso, sin MFA en ese intento. No se leyó el secreto ni se
modificaron mensajes. Esta prueba no garantiza la ausencia de MFA en el futuro.

El 30/10/2026 se reprodujo la preferencia de clave de paso y se confirmó el
recorrido automático Atrás → contraseña → buzón correcto con el secreto existente.
La carga lenta del buzón sigue en comprobación, sin crear una pausa falsa.
Después se completó una lectura real de octubre y se conservó en SQLite; consultar
esa caché devolvió el mismo resultado sin otro barrido. No se programaron mensajes.

Fuentes: [credenciales systemd](https://www.freedesktop.org/software/systemd/man/257/systemd-creds.html),
[sesiones y MFA de Microsoft](https://learn.microsoft.com/en-us/entra/identity/authentication/concepts-azure-multi-factor-authentication-prompts-session-lifetime).

En v536 el menú Sync Kairo separa el histórico de correos y facturas de la recuperación de acceso. En el primer factor de Excelia, la flecha Atrás de la página puede devolver al selector de cuenta. El recuperador cierra el selector nativo de claves de paso con Escape en el visor privado local de Kairo, tras verificar el origen, la cuenta y la pestaña visible. Solo introduce la contraseña cuando Microsoft ofrece el formulario para la cuenta configurada. Las peticiones de MFA y los rechazos de contraseña detienen la recuperación.

## Inicio de sesión caducado y «Choose a way to sign in» (17/12/2026)
Microsoft muestra «Sorry, your sign-in timed out» en el mismo sitio que una contraseña
incorrecta. El robot lo distingue (`expired`): no es un rechazo y, ante una comprobación
explícita, abre un inicio de sesión nuevo. En la pantalla «Choose a way to sign in»
(`/common/resume`) la opción «Use my password» aparece dos veces (lista y botón); se pulsa
el botón. El segundo factor (Authenticator) lo aprueba siempre Ángel.

## Aprobación en un toque desde Gestify (v663, 18/12/2026)
Microsoft vuelve a pedir el segundo factor cada pocas horas en la cuenta de Excelia.
Solo al pulsar «Comprobar acceso a Outlook» en Gestify, si Microsoft pide el segundo
factor, el robot elige «Approve a request on my Microsoft Authenticator app», marca
«No volver a preguntar» si la pantalla lo ofrece y publica el número
(`code`, válido 3 minutos) en `auth-status`. Gestify lo enseña en Sync Kairo y espera
la aprobación; el robot acepta «Stay signed in». Sin la pulsación nunca se envían
notificaciones. Las contraseñas rechazadas siguen bloqueadas hasta cambiar el secreto.
No se automatiza el segundo factor: lo aprueba siempre Ángel.
Tras una solicitud denegada o caducada («Request denied», «We didn't hear from you»),
la pantalla ya no puede pedir otra notificación: con la pulsación de Gestify el robot
abre un inicio de sesión nuevo y lanza una notificación nueva (v664). Los errores del
robot se registran en `auth-incidents.jsonl` solo con su tipo y líneas de código.
Tras aprobar el número, mientras Outlook carga sus carpetas el robot espera al buzón
en lugar de volver a «mfa» (v665).
