import { Component, input } from '@angular/core';

/**
 * The CV sheet. The home page shows it when the fan is at 0; /cv shows it on its own.
 * Used as an attribute on the page's section.cv, so the markup stays the kit's.
 */
@Component({
  selector: 'section[appCvSheet]',
  templateUrl: './cv-sheet.html',
})
export class CvSheet {
  /** True on /cv: the name is the page's h1 and the string is drawn once, with no script. */
  readonly page = input(false);
}
