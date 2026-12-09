import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { StudentDashboardComponent } from './features/student/dashboard/student-dashboard.component';
import { TeacherDashboardComponent } from './features/teacher/dashboard/teacher-dashboard.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: 'student',
    component: StudentDashboardComponent,
    canActivate: [authGuard, roleGuard('student')],
  },
  {
    path: 'teacher',
    component: TeacherDashboardComponent,
    canActivate: [authGuard, roleGuard('teacher')],
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' },
];