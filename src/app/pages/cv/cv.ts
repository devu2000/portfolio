import { Component } from '@angular/core';
import { CvSheet } from '../../cv-sheet/cv-sheet';

/** The CV on its own: the fan is off, the string is still, and no engine runs. */
@Component({
  selector: 'app-cv',
  imports: [CvSheet],
  templateUrl: './cv.html',
  host: { class: 'cv-page' },
})
export class Cv {}
