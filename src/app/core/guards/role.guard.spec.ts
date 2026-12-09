import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter,
} from '@angular/router';
import { AuthService } from '../services/auth.service';
import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  const run = () =>
    TestBed.runInInjectionContext(() =>
      roleGuard('teacher')({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  const url = (tree: unknown) => TestBed.inject(Router).serializeUrl(tree as UrlTree);

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('redirige al login si no hay sesión', () => {
    expect(url(run())).toBe('/login');
  });

  it('permite el rol correcto', () => {
    TestBed.inject(AuthService).loginAs('teacher');
    expect(run()).toBe(true);
  });

  it('devuelve a su panel a quien no tiene el rol', () => {
    TestBed.inject(AuthService).loginAs('student');
    expect(url(run())).toBe('/student');
  });
});