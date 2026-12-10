export type UserRole = 'student' | 'teacher';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

/** Usuario creado desde "Registrarse" (la clave se guarda como huella, no en texto plano). */
export interface RegisteredUser extends User {
  passwordHash: string;
  createdAt: string;
}
