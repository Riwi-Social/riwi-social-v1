# Propuesta: la recarga de una ruta protegida redirige a `/`

**Estado:** pendiente de revisión por Sebastian Mendoza (HU-07). No está aplicada.
**Archivo afectado:** `src/app/routes/ProtectedRoute.tsx`

## Problema

Con una sesión válida, recargar o abrir directamente una ruta protegida (`/profile`, `/admin/users`,
etc.) termina en `/`. También pasa al pulsar «Reintentar» en la pantalla de error de sesión.

## Causa

`useAuthMe` copia el usuario de `/auth/me` al store en un `useEffect`, un render después de que la
consulta termina. En ese render intermedio no hay carga, ni error, ni usuario, así que
`ProtectedRoute` redirige a `/login` y `GuestRoute` envía de inmediato a `/`.

## Cambio propuesto

```diff
-  const { isLoading, isError, refetch } = useAuthMe();
+  const { isError, refetch } = useAuthMe();
...
-  if (!user && isLoading) {
+  if (!user && !isError) {
```

Se sigue mostrando «Verificando sesión» hasta que el usuario está en el store o la consulta falla. El
`if (!user)` posterior se conserva porque TypeScript lo necesita para el tipado. No cambian
`useAuthMe`, el login ni la restauración de sesión.

## Pruebas

Cambio aplicado solo en memoria, con `VITE_ENABLE_AUTH_MOCK=false` y una API falsa. Sin errores de
tipos.

| Escenario                                  | Hoy                  | Con el cambio        |
| :----------------------------------------- | :------------------- | :------------------- |
| Recarga con sesión válida                  | `/`                  | misma ruta           |
| «Reintentar» tras un 500 en `/auth/me`     | `/`                  | misma ruta           |
| Sin token                                  | `/login`             | igual                |
| Token expirado (401)                       | `/login`, sin token  | igual                |
| Error 500 en `/auth/me`                    | pantalla de error    | igual                |
| Rol no permitido                           | `/`                  | igual                |
| Contraseña provisional                     | `/change-password`   | igual                |
| Navegación interna, `/showcase` y logout   | correcto             | igual                |

No se observaron ciclos de redirección.
