import { APP_BASE_HREF } from '@angular/common';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(),
    // No <base> tag in index.html: with one, Firefox and Safari resolve <use href="#pin">
    // against "/" instead of the current page, and the pins vanish.
    { provide: APP_BASE_HREF, useValue: '/' },
  ],
};
