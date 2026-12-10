import { TestBed } from '@angular/core/testing';
import { AuthService, DEMO_PASSWORD, SESSION_KEY, USERS_KEY } from './auth.service';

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

  it('acepta la clave pegada con espacios invisibles', () => {
    expect(service.login('estudiante@uco.test\u200B', `\u00A0${DEMO_PASSWORD}\n`)).toBe(true);
  });

  it('distingue mayúsculas y minúsculas en la clave', () => {
    expect(service.login('estudiante@uco.test', DEMO_PASSWORD.toUpperCase())).toBe(false);
  });

  it('informa el motivo del fallo', () => {
    expect(service.attemptLogin('', '')).toBe('empty');
    expect(service.attemptLogin('   ', 'abc')).toBe('empty');
    expect(service.attemptLogin('nadie@uco.test', 'abcdef')).toBe('unknown-email');
    expect(service.attemptLogin('estudiante@uco.test', 'mala')).toBe('wrong-password');
  });

  describe('registro', () => {
    const data = { name: '  Ana   Pérez ', email: ' Ana@Correo.COM ', password: 'ClaveSegura1', confirm: 'ClaveSegura1' };

    it('crea la cuenta, inicia sesión y permite volver a entrar', () => {
      expect(service.register(data)).toBe('ok');
      expect(service.currentUser()?.name).toBe('Ana Pérez');
      expect(service.role()).toBe('student');

      service.logout();
      expect(service.login('ana@correo.com', 'ClaveSegura1')).toBe(true);
      expect(service.login('ana@correo.com', 'clavesegura1')).toBe(false);
    });

    it('acepta el correo y la clave pegados con invisibles', () => {
      service.register(data);
      service.logout();
      expect(service.login('\u200Bana@correo.com ', '\uFEFFClaveSegura1\u200B ')).toBe(true);
    });

    it('guarda la cuenta sin la clave en texto plano', () => {
      service.register(data);
      const raw = localStorage.getItem(USERS_KEY) ?? '';
      expect(raw).toContain('ana@correo.com');
      expect(raw).not.toContain('ClaveSegura1');
    });

    it('rechaza datos inválidos o repetidos', () => {
      expect(service.register({ ...data, name: '  ' })).toBe('invalid-name');
      expect(service.register({ ...data, email: 'malo' })).toBe('invalid-email');
      expect(service.register({ ...data, password: '123', confirm: '123' })).toBe('weak-password');
      expect(service.register({ ...data, confirm: 'otra' })).toBe('mismatch');
      expect(service.register({ ...data, email: 'estudiante@uco.test' })).toBe('email-taken');
      expect(service.register(data)).toBe('ok');
      expect(service.register(data)).toBe('email-taken');
    });
  });

  it('ignora una sesión corrupta en el almacenamiento', () => {
    localStorage.setItem(SESSION_KEY, '{"id":1}');
    TestBed.resetTestingModule();
    expect(TestBed.inject(AuthService).isLoggedIn()).toBe(false);
  });

  it('ignora usuarios guardados dañados', () => {
    localStorage.setItem(USERS_KEY, '"basura"');
    TestBed.resetTestingModule();
    expect(TestBed.inject(AuthService).registeredCount()).toBe(0);
  });
});
