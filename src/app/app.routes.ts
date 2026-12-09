import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { StudentDashboardComponent } from './features/student/dashboard/student-dashboard.component';
import { TeacherDashboardComponent } from './features/teacher/dashboard/teacher-dashboard.component';
import { HomeLayoutComponent } from './layout/home-layout/home-layout.component';
import { ChallengeComponent } from './features/student/challenge/challenge.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: '',
    component: HomeLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'student', component: StudentDashboardComponent, canActivate: [roleGuard('student')] },
      { path: 'student/challenge', component: ChallengeComponent, canActivate: [roleGuard('student')] },
      { path: 'teacher', component: TeacherDashboardComponent, canActivate: [roleGuard('teacher')] },
    ],
  },
  { path: '**', redirectTo: 'login' },
];