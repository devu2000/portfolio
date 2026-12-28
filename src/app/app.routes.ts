import { Routes } from '@angular/router';

const notFound = () => import('./pages/not-found/not-found').then((m) => m.NotFound);

export const routes: Routes = [
  { path: '', title: 'Devanshu Yadav', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
  { path: 'making/sentinel', title: 'Sentinel | Devanshu Yadav', loadComponent: () => import('./pages/sentinel/sentinel').then((m) => m.Sentinel) },
  { path: 'leave-office', title: 'Leave Application Office | Devanshu Yadav', loadComponent: () => import('./pages/leave-office/leave-office').then((m) => m.LeaveOffice) },
  { path: 'wiring', title: 'Behind the switchboard | Devanshu Yadav', loadComponent: () => import('./pages/wiring/wiring').then((m) => m.Wiring) },
  { path: 'cv', title: 'CV | Devanshu Yadav', loadComponent: () => import('./pages/cv/cv').then((m) => m.Cv) },
  { path: '404', title: 'Nothing here | Devanshu Yadav', loadComponent: notFound },
  { path: '**', title: 'Nothing here | Devanshu Yadav', loadComponent: notFound },
];
