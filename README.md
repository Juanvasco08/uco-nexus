# UCO Nexus

Aplicación académica de retos y calificaciones, creada como demo para la Universidad Católica de Oriente.

## Funciones
- Roles de estudiante y docente con rutas protegidas.
- Reto con temporizador, racha y puntaje.
- Calificación automática de 0.0 a 5.0.
- Ajuste y registro de notas con vista previa.

## Tecnologías
Angular, TypeScript, Signals, Tailwind CSS y Vitest.

## Ejecutar
```bash
npm install
npm start
```

## Pruebas
```bash
npm test -- --watch=false
```

## Cuentas de prueba
| Rol | Correo | Clave |
|---|---|---|
| Estudiante | estudiante@uco.test | uco2026 |
| Docente | docente@uco.test | uco2026 |

## Limitaciones
Es una demo: el login es simulado y los datos se guardan en el navegador (LocalStorage).