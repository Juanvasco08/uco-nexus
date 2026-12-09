import { TestBed } from '@angular/core/testing';
import { AuthService, DEMO_PASSWORD, SESSION_KEY } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(AuthService);
  });

  it('inicia sin sesión', () => {
    expect(service.isLoggedIn()).toBe(false);
    expect(service.role()).toBeNull();
  });

  it('permite el acceso rápido por rol', () => {
    service.loginAs('teacher');
    expect(service.role()).toBe('teacher');
  });

  it('acepta credenciales válidas', () => {
    expect(service.login('  Estudiante@UCO.test ', DEMO_PASSWORD)).toBe(true);
    expect(service.role()).toBe('student');
  });

  it('rechaza una clave incorrecta', () => {
    expect(service.login('estudiante@uco.test', 'mala')).toBe(false);
    expect(service.isLoggedIn()).toBe(false);
  });

  it('guarda la sesión', () => {
    service.loginAs('student');
    TestBed.tick();
    expect(localStorage.getItem(SESSION_KEY)).toContain('stu-1');
  });

  it('cierra y borra la sesión', () => {
    service.loginAs('student');
    TestBed.tick();
    service.logout();
    TestBed.tick();
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });
});