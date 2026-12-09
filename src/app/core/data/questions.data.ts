import type { Question } from '../models/question.model';

export const QUESTIONS: Question[] = [
  {
    id: 'q1', category: 'HTML', text: '¿Qué etiqueta representa la navegación principal?',
    options: ['<div>', '<nav>', '<menu-bar>', '<header-link>'], correctIndex: 1,
    explanation: '<nav> es la etiqueta semántica para los enlaces de navegación.',
  },
  {
    id: 'q2', category: 'CSS', text: '¿Qué propiedad cambia la dirección de un contenedor flex?',
    options: ['flex-direction', 'flex-align', 'direction-flex', 'justify-items'], correctIndex: 0,
    explanation: 'flex-direction define si los elementos van en fila o en columna.',
  },
  {
    id: 'q3', category: 'JavaScript', text: '¿Qué caracteriza a una variable declarada con const?',
    options: ['Es global', 'No tiene tipo', 'No se puede reasignar', 'Solo guarda números'], correctIndex: 2,
    explanation: 'const impide reasignar, aunque un objeto sí puede cambiar por dentro.',
  },
  {
    id: 'q4', category: 'TypeScript', text: '¿Para qué sirve una interface?',
    options: ['Para dar estilos', 'Para describir la forma de un objeto', 'Para crear rutas', 'Para guardar datos'], correctIndex: 1,
    explanation: 'Define qué propiedades y tipos debe tener un objeto.',
  },
  {
    id: 'q5', category: 'Angular', text: '¿Cómo se lee el valor de un signal llamado total?',
    options: ['total.value', 'total', 'read(total)', 'total()'], correctIndex: 3,
    explanation: 'Un signal se lee llamándolo como una función.',
  },
  {
    id: 'q6', category: 'Angular', text: '¿Qué se usa para un valor derivado de otros signals?',
    options: ['computed()', 'inject()', 'input()', 'provide()'], correctIndex: 0,
    explanation: 'computed() se recalcula cuando cambian los signals que lee.',
  },
  {
    id: 'q7', category: 'Angular', text: '¿Qué pieza decide si se puede entrar a una ruta?',
    options: ['Un pipe', 'Un modelo', 'Un guard', 'Un template'], correctIndex: 2,
    explanation: 'El guard permite el acceso o redirige antes de mostrar la pantalla.',
  },
  {
    id: 'q8', category: 'Git', text: '¿Qué comando guarda los cambios preparados en el historial?',
    options: ['git add', 'git commit', 'git clone', 'git status'], correctIndex: 1,
    explanation: 'git add prepara los cambios y git commit los registra.',
  },
  {
    id: 'q9', category: 'Git', text: '¿Qué comando envía tus commits a GitHub?',
    options: ['git pull', 'git init', 'git log', 'git push'], correctIndex: 3,
    explanation: 'git push sube los commits locales al repositorio remoto.',
  },
  {
    id: 'q10', category: 'SQL', text: '¿Qué sentencia consulta datos de una tabla?',
    options: ['SELECT', 'INSERT', 'UPDATE', 'DELETE'], correctIndex: 0,
    explanation: 'SELECT lee datos sin modificarlos.',
  },
];