# Informe de Mejoras de Seguridad y Mitigación de Vulnerabilidades

**Proyecto:** Fundación Vittal - Landing Page
**Fecha:** 26 de Mayo de 2026
**Herramienta de Auditoría:** OWASP ZAP (ZAP by Checkmarx, v2.17.0)

## Resumen Ejecutivo

Tras someter el sitio web a múltiples escaneos de seguridad pasiva e intrusiva utilizando OWASP ZAP, se identificaron y resolvieron diversas configuraciones permisivas y vulnerabilidades potenciales categorizadas con un **Riesgo Medio**. El resultado final es una aplicación web endurecida ("hardened") que cumple con estrictos estándares de seguridad de producción, sin comprometer el rendimiento (Core Web Vitals).

A continuación se detalla el historial de hallazgos y las acciones correctivas aplicadas en la base de código y en la capa de despliegue (Vercel).

---

## 1. Integridad de Recursos Secundarios (SRI) en Tipografías Externas

*   **Riesgo Inicial:** Medio
*   **Vulnerabilidad:** El sitio cargaba hojas de estilo dinámicas desde servidores externos (`fonts.googleapis.com`) sin un hash de integridad (SRI). Esto exponía el proyecto a un ataque de inyección de código si la red de distribución (CDN) de terceros era comprometida.
*   **Solución Implementada:** 
    *   Se eliminó por completo la dependencia de servicios de fuentes externos.
    *   Se descargaron los archivos variables `.woff2` de la tipografía "Outfit" y se auto-hospedaron localmente en el directorio `public/fonts/`.
    *   Se declararon reglas locales `@font-face` en `src/style.css`.
*   **Estado Final:** **Solucionado al 100%.** Al servir las tipografías desde el mismo dominio de origen, se elimina el riesgo de inyecciones externas y se mejora el tiempo de carga.

## 2. Endurecimiento de la Política de Seguridad de Contenido (CSP)

*   **Riesgo Inicial:** Medio
*   **Vulnerabilidad:** El reporte detectó que la directiva `style-src` no estaba completamente restringida o requería ajustes para prevenir la inyección de estilos maliciosos. Previamente, el HTML utilizaba atributos `style="..."` en línea, lo cual viola políticas CSP estrictas (que bloquean `unsafe-inline`).
*   **Solución Implementada:**
    *   Se reestructuró el HTML (`index.html`) para eliminar **todos** los estilos en línea (`style="..."`). Ejemplos incluyen el contenedor del logo (`.logo`) y los bloques de texto de información general (`.info-general`).
    *   Todos los estilos visuales fueron trasladados a clases semánticas en `src/style.css`.
    *   En `vercel.json`, la cabecera `Content-Security-Policy` fue restringida drásticamente:
        *   `style-src 'self'` (Se eliminaron las excepciones a dominios de Google).
        *   `font-src 'self'` (Se eliminaron las excepciones a dominios de Google).
*   **Estado Final:** **Solucionado al 100%.** El sitio ahora opera bajo una CSP estricta que impide cualquier ejecución en línea de scripts o estilos no autorizados.

## 3. Restricción de Recursos Cruzados (CORS)

*   **Riesgo Inicial:** Medio
*   **Vulnerabilidad:** Los recursos estáticos generados por el empaquetador (`/assets/index-*.css`) estaban siendo servidos con la cabecera permisiva predeterminada `Access-Control-Allow-Origin: *`, lo que permitía a dominios de terceros leer arbitrariamente los activos del sitio.
*   **Solución Implementada:**
    *   En la configuración de enrutamiento (`vercel.json`), se sobrescribió explícitamente el comodín de Vercel para las rutas `/assets/(.*)` y `/fonts/(.*)`.
    *   Se forzó la cabecera `Access-Control-Allow-Origin: https://www.fundacionvittal.org.ar`.
    *   Se actualizó la cabecera global a `Cross-Origin-Resource-Policy: same-origin` para el aislamiento máximo.
*   **Estado Final:** **Solucionado al 100%.** Los activos del sitio ya no pueden ser embebidos o leídos mediante solicitudes XHR/Fetch desde orígenes no autorizados.

## 4. Control de Caché en Rutas Sensibles

*   **Riesgo Inicial:** Informativo / Prevención Proactiva
*   **Vulnerabilidad:** El escáner advirtió sobre la falta de directivas estrictas de caché en la página principal, lo cual podría permitir que proxies compartidos guarden respuestas HTML indefinidamente.
*   **Solución Implementada:**
    *   Se aislaron las rutas estructurales `/` y `/index.html` en `vercel.json`.
    *   Se aplicaron cabeceras estrictas de prevención de almacenamiento:
        *   `Cache-Control: no-cache, no-store, must-revalidate`
        *   `Pragma: no-cache`
        *   `Expires: 0`
*   **Estado Final:** **Solucionado al 100%.** El marco estructural de la aplicación web forzará siempre a los navegadores a solicitar la última versión al servidor.

## 5. Análisis de Falsos Positivos y Avisos Informativos

Durante la auditoría, ZAP marcó ciertos elementos bajo un nivel de riesgo "Informativo" que, tras ser analizados, resultaron ser comportamientos esperados y seguros de la infraestructura:

*   **Aviso "Recuperado de la Caché" en Archivos Estáticos:** ZAP detectó la cabecera `Age` en los archivos CSS y JS de la ruta `/assets/`. Esto es intencionado y **no es una vulnerabilidad**. Es el comportamiento esperado de la red CDN (Edge Cache) de Vercel, necesaria para garantizar el alto rendimiento global del sitio web en la entrega de recursos que no manejan información sensible ni datos de usuarios.
*   **Aviso "Comentarios Sospechosos":** ZAP identificó la palabra `FROM` en el código. Esto provino de un script empaquetado de análisis de tráfico (Vercel Analytics). No existía ninguna exposición real de bases de datos o código fuente confidencial en los comentarios.

---

### Conclusión Final

La plataforma de **Fundación Vittal** ha sido refactorizada exitosamente para mitigar todas las alertas relevantes de nivel Medio detectadas en los escaneos de seguridad. El proyecto ahora mantiene un nivel de protección muy superior al promedio, preparado para un entorno de producción exigente y libre de fugas de datos o vulnerabilidades de Cross-Origin y Content Security Policy.
