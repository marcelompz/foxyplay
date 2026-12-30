# **Plan Ajustado de Integración: Frontend de Casino sobre Openora**

Especificación técnica de arquitectura, fronteras transaccionales, hoja de ruta e ingeniería de integración para entorno regulado en Paraguay.

# **1\. Resumen Ejecutivo y Objetivos**

El presente documento define la arquitectura técnica, la estrategia de licenciamiento y la hoja de ruta de implementación para el desarrollo de un frontend headless desacoplado que consumirá los servicios centrales provistos por el motor open-source `@openora/core`. El objetivo principal es desplegar una plataforma de apuestas online robusta, auditable y conforme a las directrices regulatorias de la Comisión Nacional de Juegos de Azar (CONAJZAR) y la Dirección Nacional de Ingresos Tributarios (DNIT) de la República del Paraguay.

## **Correcciones Principales Respecto al Enfoque Preliminar**

* **Bifurcación estricta de hitos (Hito A vs. Hito B):** Se descarta el despliegue directo a producción en un ciclo único. El proyecto se divide en una prueba de concepto técnica sin dinero real (Hito A, Semanas 1 a 4\) orientada a la validación de contratos, y un posterior piloto regulado con pasarelas de pago locales y agregadores de juego certificados (Hito B, Semanas 5 a 10).  
* **Eliminación de slots locales vía iframes inseguros:** Se prohíbe de forma terminante el uso de juegos open-source embebidos localmente que pretendan resolver apuestas o sincronizar balances en el frontend mediante `window.postMessage`. En su lugar, el 100 % de los créditos, débitos y cálculos de RNG (Generador de Números Aleatorios) deben originarse y liquidarse de forma transaccional en el backend.  
* **Consolidación técnica y pinning de dependencias:** Unificación del pipeline de autenticación bajo `better-auth`, adopción limpia de Next.js 15 junto a Tailwind CSS v4 (evitando colisiones con configuraciones obsoletas de PostCSS/Tailwind v3) y fijación determinista (pinning) de las versiones pre-1.0 (alpha) del ecosistema Openora para evitar roturas de compatibilidad no controladas.  
* **Mitigación del riesgo de copyleft comercial (AGPL-3.0):** Resolución y blindaje del modelo de distribución del software antes del despliegue en entornos de terceros o modelos SaaS, analizando el impacto de la licencia GNU Affero General Public License v3 frente al licenciamiento comercial corporativo de Blurify.

# **2\. Stack Tecnológico Unificado**

A fin de prevenir divergencias en tiempo de compilación y ejecución, se homogeniza el stack de desarrollo y despliegue:

| Capa | Tecnología / Herramienta | Propósito y notas de compatibilidad |
| :---- | :---- | :---- |
| **Backend / Core Engine** | Openora (`@openora/core`, Hono, oRPC, Drizzle ORM, Zod, PostgreSQL) | Versión pre-1.0 (alpha). Se exige pinning estricto de dependencias en `package.json` mediante hashes de bloqueo exactos. |
| **Autenticación** | `better-auth` | Pipeline único de emisión de sesiones y tokens. Desacoplado de capas JWT redundantes o contexts paralelos no sincronizados. |
| **Frontend Consumidor** | Next.js 15 \+ React 19 \+ Tailwind CSS v4 | Shell headless consumiendo la API mediante SDK tipado derivado de `@openora/core/react` o `@orpc/client` \+ `@orpc/react`. |
| **Almacenamiento y Datos** | PostgreSQL 16+ con pgcrypto | Almacén relacional transaccional (ACID) y cadena de bloques hash interna para el log inmutable de auditoría. |
| **Infraestructura de Borde** | Traefik v3 \+ Cloudflare Enterprise/Pro | Terminación TLS 1.3 automática, proxy reverso, WAF corporativo, mitigación anti-DDoS e inspección de tráfico malicioso. |
| **Respaldo y Auditoría** | Docker Compose \+ S3 Inmutable (Object Lock) | Backups en caliente diarios cifrados con AES-256 y replicación de snapshots a bucket S3 inmutable para trazabilidad fiscal. |

## **Regla de Aislamiento de Repositorios**

El repositorio del frontend consumidor se denominará formalmente bajo nomenclatura kebab-case (ej. `casino-frontend-client`). Debe mantenerse estrictamente desvinculado a nivel de control de versiones respecto al monorepositorio upstream de `openora`. Queda terminantemente prohibido anidar árboles de Git (`.git` dentro de submódulos) o acoplar pipelines de CI/CD que contaminen el repositorio consumidor con el código base del core.

# **3\. Arquitectura y Frontera de Seguridad**

La arquitectura desacopla el cliente de navegación de cualquier facultad de adjudicación monetaria o manipulación de estado contable.

```
+-------------------------------------------------------------------------+
|                         NAVEGADOR DEL USUARIO                           |
|  Next.js 15 Headless Client (UI / Sesión de Juego / Consulta de Saldo)  |
+------------------------------------+------------------------------------+
                                     |
                                     | Intención de Apuesta / Depósito (HTTPS / TLS 1.3)
                                     v
+------------------------------------+------------------------------------+
|                         TRAEFIK V3 / WAF                                |
+------------------------------------+------------------------------------+
                                     |
                                     | Proxy Inverso / Rate Limiting
                                     v
+------------------------------------+------------------------------------+
|                         OPENORA CORE ENGINE                             |
|  - better-auth (Validación de Sesión y Perfiles)                        |
|  - oRPC Router + Drizzle ORM (Validación Zod estricta)                  |
|  - Ledger Transaccional Inmutable (Contabilidad de Wallet)              |
|  - Auditoría Append-Only (Encadenamiento Hash SHA-256)                  |
+-------------------+---------------------------------+-------------------+
                    |                                 |
                    v S2S                             v S2S
+-------------------+-------------+     +-------------+-------------------+
|     PROVEEDOR DE JUEGO HOMOL.   |     |    PASARELA DE PAGO / PSP       |
|   (RNG Certificado / S2S Debit) |     |  (Integración Bancaria PYG/USD) |
+---------------------------------+     +---------------------------------+
```

## **Frontera Estricta de Dinero**

1. El frontend únicamente emite **intenciones de transacción** (apuesta, retiro o recarga) y solicita la renderización del balance autorizado devuelto por el servidor.  
2. Jamás se permite la deducción, adición o pre-cálculo de balances localmente dentro del estado de React (`useState`, `zustand` o `localStorage`).  
3. Toda mutación financiera en el backend requiere la resolución previa de saldo a nivel de base de datos con aislamiento serializable (`SELECT ... FOR UPDATE`), garantizando protección ante race conditions o ataques de doble gasto (*double spending*).

## **Auditoría Encadenada (SHA-256 Append-Only)**

Para cumplir con las inspecciones normativas de la CONAJZAR y los reportes tributarios exigidos por la DNIT:

* Cada movimiento contable (débito, crédito, ajuste, rollover de bonos) se registra en un ledger inmutable append-only.  
* Cada registro computa un hash criptográfico `SHA-256(id_previo + timestamp + payload_json + hash_previo)`.  
* Dicho encadenamiento garantiza matemáticamente que ninguna transacción previa pueda ser editada, suprimida o intercalada sin invalidar la integridad total del registro contable de la plataforma.

## **Proveedores de Juego y Mecánica de Integración**

* **En Hito A:** Se habilitará un adaptador local tipo mock/sandbox ejecutado dentro del proceso de Openora, el cual simulará eventos de resultado aleatorio de slots/mesas directamente en el backend para validar el flujo completo de débito, cálculo y crédito en la wallet del usuario sin riesgo de fraude.  
* **En Hito B:** Se eliminará el simulador mock para dar paso exclusivo a agregadores de juego B2B certificados (e.g., Pragmatic Play, Evolution, BGaming). La integración se ejecutará únicamente bajo arquitectura Server-to-Server (S2S) autenticada mediante HMAC/mTLS; el juego se desplegará dentro de un iframe que consume la URL autenticada generada por el proveedor, y cada giro comunicará su resultado al backend de Openora, nunca al cliente Next.js.

## **Separación de Entornos por Operador**

Se prohíbe el uso de arquitecturas multi-tenant lógicas compartidas para bases de datos de operadores en producción. Cada operador licenciado dispondrá de:

* Un stack de infraestructura físicamente o lógicamente aislado en Docker/Kubernetes dedicado.  
* Base de datos PostgreSQL con credenciales y llaves de cifrado en reposo independientes.  
* Credenciales Cloudflare, certificados TLS y buckets S3 desacoplados para evitar fuga cruzada de datos y garantizar auditorías individuales sin exposición a terceros.

# **4\. Hoja de Ruta en Dos Hitos (10 Semanas)**

Se amplía el marco de ejecución de 6 a 10 semanas para garantizar la correcta parametrización legal, auditoría técnica de dependencias pre-1.0 y certificaciones de integración requeridas por regulaciones locales.

| Fase / Hito | Duración | Entregables Principales | Criterio de Salida (DoD) |
| :---- | :---- | :---- | :---- |
| **Fase 1: Core Freeze & Setup** | Semana 1 | Inspección de `docs/catalog.json`, levantamiento del core (`pnpm run setup`, `db:seed`), pinning de paquetes y boilerplate inicial de app consumidora (`pnpm create:app`). | Pipeline base levantado en local sin advertencias; esquemas de oRPC y Drizzle inspeccionados y fijados. |
| **Fase 2: Autenticación & UI Shell** | Semana 2 | Integración unificada con `better-auth`, flujos de login/registro, Next.js 15 \+ Tailwind CSS v4, layouts de navegación base. | Sesiones seguras validadas extremo a extremo con cookies HTTP-only, sin advertencias en consola ni tokens expuestos. |
| **Fase 3: Transacciones de Wallet** | Semana 3 | Consumo de contratos de billetera (consulta de balances, débitos, créditos y testing de idempotencia bajo concurrencia). | Trazabilidad del 100 % de las peticiones mediante `Idempotency-Key`; balance inmutable verificado tras reintentos inducidos. |
| **Fase 4: Sandbox & Cierre Hito A** | Semana 4 | Integración del lobby, despliegue de 1 juego sandbox con resolución 100 % backend y pruebas E2E automatizadas. | **Fin Hito A:** PoC funcional completa; demostración técnica operativa sin dinero real validada en ambiente controlado. |
| **Fase 5: Módulo KYC / AML** | Semanas 5-6 | Formulario avanzado de enrolamiento, verificación de cédula de identidad paraguaya y cruce contra listas de control financiero. | Bloqueo automático de usuarios no validados conforme a lineamientos de CONAJZAR para registro de jugadores. |
| **Fase 6: PSP & Pagos Locales** | Semanas 7-8 | Adaptador para procesadores de pago paraguayos (transferencias SIPAP / Bancard / Pagopar) en PYG/USD con conciliación contable. | Webhooks de depósito y retiro con verificación de firma criptográfica y balance conciliado con tolerancia cero a discrepancias. |
| **Fase 7: Agregadores B2B & Hardening** | Semanas 9-10 | Integración S2S con agregador certificado, pruebas de estrés (k6), verificación de auditoría SHA-256 y hardening de servidores. | **Fin Hito B:** Plataforma lista para auditoría externa y despliegue del piloto regulado bajo normativa CONAJZAR/DNIT. |

## **Exclusión de Alcance**

El módulo completo de **Sportsbook** (gestión de cuotas deportivas, apuestas combinadas dinámicas, sistemas de cashout en vivo, cálculo automatizado de margen y gestión de riesgo en tiempo real) queda **estrictamente excluido del alcance del Hito A y del Hito B inicial**. Cualquier tentativa de implementación de apuestas deportivas será programada como una fase de desarrollo independiente posterior a la homologación del casino.

# **5\. Guardrails Técnicos y Cumplimiento**

## **Reglas Técnicas Obligatorias (No Negociables)**

* **Idempotencia Transaccional:** Toda llamada a endpoints que involucre movimiento de fondos debe exigir obligatoriamente una cabecera `Idempotency-Key` (UUIDv4) con TTL de deduplicación de 24 horas en base de datos.  
* **Validación Zod Estricta:** No se aceptará ninguna entrada en endpoints oRPC que no cuente con su esquema de validación Zod exhaustivo. Los esquemas compartidos deben exportarse desde el core para garantizar tipado idéntico en frontend y backend.  
* **Manejo Monetario sin Coma Flotante (Floats):** Queda terminantemente prohibido el uso de tipos de datos `Float` o `Double` para almacenar o calcular importes de dinero. Todas las sumas deben procesarse en centavos o unidades mínimas indivisibles de la divisa (e.g., enteros `BigInt` en JavaScript y `BIGINT` en PostgreSQL) para prevenir errores de redondeo IEEE 754\.  
* **Desactivación de Telemetría:** El archivo de entorno de todo despliegue de pruebas, staging y producción debe contener explícitamente `OPENORA_TELEMETRY_DISABLED=1`.

## **Reglas Flexibilizadas para Desarrollo**

* **Tipado e Interfaces:** Se permite la definición de interfaces de TypeScript intermedias en el cliente cuando la transformación de los esquemas Zod nativos facilite el modelado de componentes visuales en React.  
* **Comentarios Técnicos:** Se aprueba el uso de comentarios explicativos breves en el código fuente exclusivamente en zonas complejas de conciliación de balances, firmas de webhooks bancarios y algoritmos de prueba criptográfica.

## **Licencia de Software y Resguardo Regulatorio**

* **Mitigación AGPL-3.0:** El equipo técnico y legal debe formalizar si el core de Openora se empleará bajo AGPL-3.0 (lo que exige liberar como código abierto cualquier modificación que opere a través de red) o si se adquirirá la licencia comercial privativa suministrada por Blurify. Esta decisión debe cerrarse antes de cualquier despliegue comercial con clientes terceros.  
* **Contratos TIC y Responsabilidad Legal:** Todo contrato de provisión de infraestructura o software con operadores debe incorporar una cláusula formal de indemnidad técnica y exigir, como condición previa suspensiva, la presentación de la vigencia de la resolución de licencia emitida por CONAJZAR y la constancia de RUC activo ante la DNIT.

# **6\. Checklist de Inicio Inmediato (Antes de la Semana 1\)**

Verificación obligatoria previa al arranque de las tareas de desarrollo:

- [ ] Entorno de ejecución base verificado en las máquinas de desarrollo: Node.js 26.13.1 o superior, pnpm 12.21 o superior y Docker Compose v2+ funcionales.  
- [ ] Inspección y exportación completa del contrato de API real generado a partir de `docs/catalog.json` y del monorepositorio `packages/core`.  
- [ ] Congelamiento y fijación determinista (*pinning*) de versiones de dependencias de Openora en el `package.json` del repositorio consumidor.  
- [ ] Dictamen legal y directiva comercial resuelta respecto a la adopción de AGPL-3.0 frente a la adquisición de la licencia corporativa Blurify.  
- [ ] Configuración del entorno de infraestructura dedicado y aislado, asegurando la no utilización de cuentas personales ni servidores compartidos con otros proyectos.

