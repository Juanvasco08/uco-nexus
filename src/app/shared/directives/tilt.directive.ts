import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';

/**
 * Efecto 3D sutil: la tarjeta se inclina hacia el puntero y deja un brillo que lo sigue.
 * Se desactiva con `prefers-reduced-motion` y en pantallas táctiles.
 */
@Directive({ selector: '[appTilt]', host: { class: 'tilt' } })
export class TiltDirective {
  /** Inclinación máxima en grados. */
  readonly appTilt = input<number | string>(6);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  private get enabled(): boolean {
    return typeof matchMedia === 'function'
      && !matchMedia('(prefers-reduced-motion: reduce)').matches
      && matchMedia('(hover: hover)').matches;
  }

  @HostListener('pointermove', ['$event'])
  onMove(event: PointerEvent): void {
    if (!this.enabled) return;
    const node = this.el.nativeElement;
    const rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const max = Number(this.appTilt()) || 6;
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    node.style.setProperty('--ry', `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
    node.style.setProperty('--rx', `${((0.5 - y) * 2 * max).toFixed(2)}deg`);
    node.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    node.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
  }

  @HostListener('pointerleave')
  onLeave(): void {
    const node = this.el.nativeElement;
    node.style.setProperty('--rx', '0deg');
    node.style.setProperty('--ry', '0deg');
  }
}
