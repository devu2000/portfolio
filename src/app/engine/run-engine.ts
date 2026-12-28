import { afterNextRender, DestroyRef, ElementRef, inject } from '@angular/core';

/**
 * Starts one of the kit's engines on the page's .room once it is in the browser,
 * and stops it when the page goes. Call it from a page component's field initializer.
 * It never runs during prerendering: afterNextRender only fires in the browser.
 */
export function runEngine(start: (room: HTMLElement) => () => void): void {
  const host: ElementRef<HTMLElement> = inject(ElementRef);
  let stop: (() => void) | undefined;
  afterNextRender(() => {
    const room = host.nativeElement.querySelector<HTMLElement>('.room');
    if (room) stop = start(room);
  });
  inject(DestroyRef).onDestroy(() => stop?.());
}
