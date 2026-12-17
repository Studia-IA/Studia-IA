# Análisis completo del Issue #68
## fix(auth): corregir la recuperación de contraseña

**Fecha:** 10/12/2026 (v2, corregido)  
**Analista:** Héctor (agente IA)  
**Estado:** Corregido en PR #71

> **⚠️ Versión 1 de este análisis estaba incompleta.** Inicialmente se afirmó
> que "el código era correcto, solo configuración de Supabase". Alex lo reprodujo
> en producción (Firefox, navegación privada) y dejó el diagnóstico correcto en
> la revisión del PR #71: **el modal sí se generaba, pero quedaba oculto detrás
> del login**. Este documento refleja el análisis completo.

---

## 🐛 Causa raíz (dos problemas)

### 1. z-index: el modal nacía detrás de la pantalla de login (el bug real)

El botón «¿Has olvidado tu contraseña?» y la función `resetPassword()` funcionaban
correctamente. Lo que fallaba era la **capa de presentación**:

| Elemento | z-index | Dónde se monta |
|---|---:|---|
| `.modal-backdrop` | **100** | `#modalRoot` |
| `.toast-root` | 200 | `#toastRoot` |
| `.login-screen` | **480** | `#loginScreen` |
| `.onboarding` | 485 | `#onboardingScreen` |
| `.boot-screen` | 500 | `#bootScreen` |

Los modales se montan en `#modalRoot` (línea 209 de `index.html`), un contenedor
hermano del login. Con `z-index: 100` frente al `480` del login, el modal se
pintaba **completamente tapado**: el DOM existía, el usuario no veía nada ni
podía interactuar.

Esto no siempre estuvo roto: el sistema de modales (`ui.js`) se escribió cuando
la pantalla más alta era un toast (200). Cuando se introdujeron el login (480)
y el onboarding (485), los modales **no se reubicaron en la jerarquía**. Por eso
el fallo se veía solo desde el login (en el resto de la app, sin pantalla de
480 por encima, los modales se veían bien).

### 2. Supabase: `redirectTo` fuera de la allow-list

Aunque el modal se viera, el `resetPasswordForEmail` con
`redirectTo: window.location.origin + '/'` fallaría si esa URL no está en
Authentication → URL Configuration de Supabase (ya lo configuraste,
gracias por eso). **No era la causa del fallo visible**, pero sí un problema
latente que impedía el envío.

---

## ✅ Solución aplicada (v0.5.16)

`assets/css/components.css`:

```css
/* antes */
.modal-backdrop { position: fixed; inset: 0; z-index: 100; ... }

/* ahora */
.modal-backdrop { position: fixed; inset: 0; z-index: 600; ... }
```

**600** es el valor elegido porque el sistema de modales de `ui.js` es genérico:
los modales de recuperación, confirmación, edición, etc. **deben ser siempre lo
más alto de la interfaz**, por encima de cualquier pantalla de capa completa
(login 480, onboarding 485, boot 500) y de los toasts (200), que también estaban
ocultos bajo el login al intentar mostrar errores.

Consecuencias verificadas:
- El modal de recuperación es visible y usable desde el login.
- Cualquier modal abierto sobre onboarding o boot (confirmaciones, etc.) ya no
  queda tapado.
- No cambia ningún comportamiento lógico: es puramente de presentación.

Versión subida a **0.5.16** en los 4 sitios (`index.html`, `main.js`,
`package.json`, `tests.html`).

---

## 🔬 Pruebas realizadas (arnés del repo, Chrome headless + CDP)

Se creó un test específico (`test-forgot-password.js`) usando el driver real del
arnés (`tools/arnes/driver.js`), con **la copia del harness** (auth y Luna
simuladas, el resto real). Resultado con el fix:

```
OK - pantalla de login visible
OK - boton "olvidado" pulsado
OK - modal de recuperacion presente en el DOM
OK - z-index del modal (600) supera al del login (480)
OK - el modal muestra "Recuperar contrasena"
OK - el click cae dentro del modal (elementFromPoint)
OK - el login no intercepta el click
OK - el input de email del modal recibe el foco
OK - se puede escribir el email en el modal
OK - sin errores JavaScript de pagina

PRUEBA #68 OK (10 comprobaciones)
```

**Prueba negativa (control):** con el CSS anterior (`z-index: 100`) el mismo test
falla exactamente donde dijo Alex:

```
KO - z-index del modal (100) supera al del login (480)
KO - el click cae dentro del modal (elementFromPoint)   → caía en un botón del login
KO - el login no intercepta el click
PRUEBA #68 FALLIDA (3 fallos)
```

Esto confirma que el fix resuelve el bug reproducido por Alex y no es un parche
de suerte.

**Regresión:** `node tools/arnes/harness.js --full-app` +
`node tools/arnes/mvp.test.js` → **38/38 OK** (el recorrido E2E del MVP sigue
pasando con el cambio).

---

## 📌 Lo que esto implica

- **No era "solo configuración"**: el diagnóstico de la v1 de este análisis fue
  incompleto. Queda documentado aquí para que no se repita el error.
- La configuración de Supabase (URLs de redirección + `redirectTo`) que ya
  hiciste sigue siendo **necesaria**: es la segunda mitad del flujo (envío real
  del email). Sin ella, el modal se vería pero el envío fallaría.
- **Verificación final:** abrir la app servida, pulsar «¿Has olvidado tu
  contraseña?» con una cuenta existente y confirmar que llega el email y que el
  enlace permite fijar una contraseña nueva. El test headless no puede comprobar
  el envío real de email (eso depende de tu configuración de SMTP en Supabase).

---

## 📚 Referencias

- Diagnóstico original de Alex en la revisión del PR #71 (CHANGES_REQUESTED).
- Supabase Redirect URLs: https://supabase.com/docs/guides/auth#redirect-urls
