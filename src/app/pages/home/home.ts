import { Component } from '@angular/core';
import { CvSheet } from '../../cv-sheet/cv-sheet';
import { runEngine } from '../../engine/run-engine';
import { hangWall } from '../../engine/wall.js';

@Component({
  selector: 'app-home',
  imports: [CvSheet],
  templateUrl: './home.html',
  host: { class: 'home-page' },
})
export class Home {
  constructor() {
    runEngine(hangWall);
  }
}
