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

  it('permite el acceso rápido del docente', () => {
    component.quickAccess('teacher');
    expect(navigate).toHaveBeenCalledWith(['/teacher']);
  });
});