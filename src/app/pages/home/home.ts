import { Component } from '@angular/core';
import { CvSheet } from '../../cv-sheet/cv-sheet';

@Component({
  selector: 'app-home',
  imports: [CvSheet],
  templateUrl: './home.html',
  host: { class: 'home-page' },
})
export class Home {}
