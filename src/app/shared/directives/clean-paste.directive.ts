import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';
import { cleanEmail, cleanName, cleanPassword } from '../utils/text.utils';

export type CleanKind = 'email' | 'password' | 'name';

/**
 * Limpia lo que se pega en un campo: quita espacios invisibles (ancho cero, NBSP, saltos
 * de línea, BOM…) sin tocar mayúsculas/minúsculas ni caracteres internos de la clave.
 * El control de formulario recibe el valor ya limpio mediante un evento `input`.
 */
@Directive({ selector: 'input[appCleanPaste]' })
export class CleanPasteDirective {
  readonly appCleanPaste = input<CleanKind>('password');
  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef);

  private clean(text: string): string {
    switch (this.appCleanPaste()) {
      case 'email': return cleanEmail(text);
      case 'name': return cleanName(text);
      default: return cleanPassword(text);
    }
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text');
    if (typeof text !== 'string') return; // sin acceso al portapapeles: se deja el comportamiento nativo

    event.preventDefault();
    const input = this.el.nativeElement;
    const cleaned = this.clean(text);
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;

    input.setRangeText(cleaned, start, end, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /** Al salir del campo se deja el valor limpio (sin invisibles ni espacios sobrantes). */
  @HostListener('blur')
  onBlur(): void {
    const input = this.el.nativeElement;
    const cleaned = this.clean(input.value);
    if (cleaned !== input.value) {
      input.value = cleaned;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
}
