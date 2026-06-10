# Informe de Desarrollo y Seguridad: Fundación Vittal

A continuación se detalla el resumen del trabajo de optimización, despliegue y seguridad realizado para el portal web de la Fundación Vittal.

## ⏱️ Resumen de Tiempos Dedicados

| Tarea | Tiempo Estimado |
| :--- | :--- |
| Ajustes de UI, Animaciones (Heartbeat/Shine) y Módulos | 1 h 20 min |
| Procesamiento y Optimización de Imágenes a WebP | 30 min |
| Configuración de Seguridad en Vercel y Corrección PageSpeed | 15 min |
| Delegación de Dominio en Amazon (AWS / Route 53) | 10 min |
| Rediseño Navbar, Proporciones Corporativas y Edición SVG | 45 min |
| Integración de Telemetría (Vercel Web Analytics) y CSP | 15 min |
| **Tiempo Total Dedicado** | **3 horas y 15 minutos** |

---

## 🏆 Certificación de Seguridad Nivel A+

Se ha configurado una estricta política de seguridad (`vercel.json`) implementando `Content-Security-Policy` (CSP), `HSTS`, `X-Frame-Options` y otras cabeceras avanzadas para asegurar el sitio web ante ataques. 

Como resultado de este trabajo, el sitio ha logrado la calificación máxima en la industria:

> [!IMPORTANT]  
> **Calificación A+ en Mozilla Observatory**  
> Puedes comprobar el análisis público y oficial aquí:  
> 🔗 [Ver Análisis en Mozilla Observatory](https://developer.mozilla.org/en-US/observatory/analyze?host=www.fundacionvittal.org.ar)

---

## ⚡ Rendimiento y Accesibilidad (PageSpeed Insights)

Adicionalmente, se resolvieron y documentaron las sugerencias arrojadas por las auditorías de rendimiento de Google Lighthouse y PageSpeed Insights:
* **Mejora del LCP y CLS**: Agregado de atributos `width`, `height` y `loading="lazy"` a las imágenes para prevenir desplazamientos de diseño y optimizar los tiempos de carga en dispositivos móviles y de escritorio.
* **Accesibilidad AAA**: Aumento del nivel de contraste de las letras del pie de página al color gris `#f8f9fa`, superando el nivel requerido para buena visibilidad y lectura.
* **Refuerzo en Seguridad Web (XSS)**: Incorporación de la política estricta `require-trusted-types-for 'script'` orientada a evitar cualquier tipo de inyección maliciosa en el código del sitio.
* **Optimización Vectorial (SVG)**: Ajuste matemático del `viewBox` del logotipo institucional para eliminar "márgenes fantasma", permitiendo un renderizado mucho más nítido y de mayor tamaño en la barra de navegación sin afectar la estructura CSS ni causar *layout shifts*.
* **Refactorización UI/UX (Navbar)**: Diseño minimalista de proporciones corporativas con tipografía en mayúsculas, remoción de botones redundantes y espaciado dinámico adaptativo.
* **Telemetría y Analítica Web**: Integración del paquete de `@vercel/analytics` en el entorno de Vanilla JS para contabilizar visitas y dispositivos de usuarios, con el correspondiente permiso añadido a las cabeceras CSP de forma segura.

---

## ☁️ Capacidades de Hosting (Vercel Hobby Plan)

El portal se encuentra alojado bajo el plan *Hobby* gratuito de Vercel. Debido a las eficientes arquitecturas implementadas en el código, el sitio es capaz de resistir un tráfico muy alto con los recursos gratuitos:

> [!NOTE]  
> **Límites de Transferencia Mensual**:  
> El plan Hobby gratuito de Vercel te otorga **100 GB** de transferencia de ancho de banda por mes. Al ser tu web completamente estática y tener las imágenes súper optimizadas en WebP (pesan poquísimo), **puede soportar tranquilamente entre 10.000 y 50.000 visitas al mes** sin que te cobren nada.

---

## 🛠️ Stack Tecnológico y Arquitectura

El siguiente diagrama detalla cómo interactúan las tecnologías empleadas para garantizar un rendimiento óptimo y un despliegue seguro en producción:

```mermaid
graph TD
    %% Nodos
    Dev[Desarrollo Local\nHTML / CSS / JS]
    Vite[Vite Bundler\nOptimización & WebP]
    GitHub[GitHub Repo\nControl de Versiones]
    Vercel[Vercel Cloud\nHosting & CDN]
    Headers[Políticas de Seguridad\nvercel.json]
    AWS[Amazon Route 53\nDelegación DNS]
    Prod((www.fundacionvittal.org.ar\nUsuario Final))

    %% Relaciones
    Dev -->|Build y Minificación| Vite
    Vite -->|Push| GitHub
    GitHub -->|CI/CD Automático| Vercel
    AWS -.->|Apunta Dominio| Vercel
    Vercel -->|Aplica Headers| Headers
    Headers -->|Sirve Contenido A+| Prod

    %% Estilos
    style Dev fill:#f0f4f8,stroke:#1d3557,stroke-width:2px
    style Vite fill:#a8dadc,stroke:#1d3557,stroke-width:2px
    style Vercel fill:#1d3557,color:#fff,stroke-width:2px
    style AWS fill:#f77f00,color:#fff,stroke-width:2px
    style Prod fill:#0055B8,color:#fff,stroke-width:2px
```
