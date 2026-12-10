import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { DEMO_PASSWORD } from '../../../core/services/auth.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let navigate: ReturnType<typeof vi.spyOn>;

  const submit = async () => {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [LoginComponent], providers: [provideRouter([])] });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('inicia con el formulario inválido', () => {
    expect(component.form.invalid).toBe(true);
  });

  it('muestra errores al enviar vacío', async () => {
    await submit();
    expect(fixture.nativeElement.textContent).toContain('Escribe un correo válido');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('avisa si la clave es incorrecta', async () => {
    component.form.setValue({ email: 'estudiante@uco.test', password: 'incorrecta' });
    await submit();
    expect(fixture.nativeElement.textContent).toContain('Correo o clave incorrectos');
  });

  it('entra con credenciales válidas', async () => {
    component.form.setValue({ email: 'estudiante@uco.test', password: DEMO_PASSWORD });
    await submit();
    expect(navigate).toHaveBeenCalledWith(['/student']);
  });

  it('ya no muestra los botones de acceso rápido y sí las credenciales desplegables', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).not.toContain('Acceso rápido');
    expect(fixture.nativeElement.querySelectorAll('details').length).toBe(2);
    expect(text).toContain('docente@uco.test');
    expect(text).toContain('estudiante@uco.test');
  });

  it('rellena el formulario con las credenciales de prueba y entra', async () => {
    component.fillDemo('teacher');
    await submit();
    expect(navigate).toHaveBeenCalledWith(['/teacher']);
  });

  it('permite el acceso rápido del docente', () => {
    component.quickAccess('teacher');
    expect(navigate).toHaveBeenCalledWith(['/teacher']);
  });

  it('acepta correo y clave pegados con espacios invisibles', async () => {
    component.form.setValue({ email: ' \u200Bestudiante@uco.test ', password: `\u00A0${DEMO_PASSWORD}\u200B\n` });
    await submit();
    expect(navigate).toHaveBeenCalledWith(['/student']);
  });

  it('explica cuando la cuenta no existe', async () => {
    component.form.setValue({ email: 'nadie@uco.test', password: 'abcdef' });
    await submit();
    expect(fixture.nativeElement.textContent).toContain('Registrarse');
    expect(navigate).not.toHaveBeenCalled();
  });

  describe('registro', () => {
    const fill = (over: Partial<Record<'name' | 'email' | 'password' | 'confirm', string>> = {}) =>
      component.registerForm.setValue({
        name: 'Ana Pérez', email: 'ana@correo.com', password: 'ClaveSegura1', confirm: 'ClaveSegura1', ...over,
      });

    const register = async () => {
      component.setMode('register');
      await fixture.whenStable();
      fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };

    it('muestra errores si se envía vacío', async () => {
      await register();
      expect(fixture.nativeElement.textContent).toContain('Escribe tu nombre');
      expect(navigate).not.toHaveBeenCalled();
    });

    it('crea la cuenta y entra', async () => {
      fill();
      await register();
      expect(navigate).toHaveBeenCalledWith(['/student']);
    });

    it('avisa si las claves no coinciden', async () => {
      fill({ confirm: 'claveSegura1' });
      await register();
      expect(fixture.nativeElement.textContent).toContain('no coinciden');
      expect(navigate).not.toHaveBeenCalled();
    });

    it('avisa si el correo ya existe', async () => {
      fill({ email: 'estudiante@uco.test' });
      await register();
      expect(fixture.nativeElement.textContent).toContain('ya tiene una cuenta');
    });
  });
});
