import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProfileComponent } from './profile.component';

describe('ProfileComponent', () => {
  const create = async () => {
    const fixture = TestBed.createComponent(ProfileComponent);
    await fixture.whenStable();
    return fixture;
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(AuthService).loginAs('student');
  });

  it('muestra nombre y correo', async () => {
    const text = (await create()).nativeElement.textContent;
    expect(text).toContain('Laura Gómez');
    expect(text).toContain('estudiante@uco.test');
  });

  it('nunca muestra la contraseña', async () => {
    expect((await create()).nativeElement.textContent).not.toContain('uco2026');
  });

  it('cambia la contraseña y la nueva sirve para ingresar', async () => {
    const component = (await create()).componentInstance;
    component.current.set('uco2026');
    component.next.set('nueva-clave');
    component.confirm.set('nueva-clave');
    component.savePassword();
    expect(component.passwordNotice()?.ok).toBe(true);

    const auth = TestBed.inject(AuthService);
    auth.logout();
    expect(auth.attemptLogin('estudiante@uco.test', 'uco2026')).toBe('wrong-password');
    expect(auth.attemptLogin('estudiante@uco.test', 'nueva-clave')).toBe('ok');
  });

  it('rechaza una contraseña actual incorrecta', async () => {
    const component = (await create()).componentInstance;
    component.current.set('otra');
    component.next.set('nueva-clave');
    component.confirm.set('nueva-clave');
    component.savePassword();
    expect(component.passwordNotice()).toEqual({ ok: false, text: 'La contraseña actual no es correcta.' });
  });

  it('actualiza el nombre en el perfil y en los intentos', async () => {
    const component = (await create()).componentInstance;
    component.name.set('Laura G. Gómez');
    component.saveName();
    expect(TestBed.inject(AuthService).currentUser()?.name).toBe('Laura G. Gómez');
  });
});
