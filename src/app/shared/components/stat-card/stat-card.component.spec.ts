import { TestBed } from '@angular/core/testing';
import { StatCardComponent } from './stat-card.component';

describe('StatCardComponent', () => {
  const create = async () => {
    const fixture = TestBed.createComponent(StatCardComponent);
    fixture.componentRef.setInput('label', 'Correctas');
    fixture.componentRef.setInput('value', 9);
    fixture.componentRef.setInput('tone', 'success');
    await fixture.whenStable();
    return fixture;
  };

  it('muestra la etiqueta y el valor', async () => {
    const fixture = await create();
    expect(fixture.nativeElement.textContent).toContain('Correctas');
    expect(fixture.nativeElement.textContent).toContain('9');
  });

  it('aplica el color según el tono', async () => {
    const fixture = await create();
    expect(fixture.componentInstance.toneClass()).toBe('text-emerald-400');
  });

  it('atenúa y explica un contador en cero', async () => {
    const fixture = TestBed.createComponent(StatCardComponent);
    fixture.componentRef.setInput('label', 'Intentos');
    fixture.componentRef.setInput('value', 0);
    fixture.componentRef.setInput('emptyHint', 'Aún sin intentos');
    await fixture.whenStable();
    expect(fixture.componentInstance.isEmpty()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Aún sin intentos');
  });
});
