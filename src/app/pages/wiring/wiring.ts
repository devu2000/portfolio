import { Component } from '@angular/core';
import { runEngine } from '../../engine/run-engine';
import { startWiring } from '../../engine/wiring.js';

@Component({
  selector: 'app-wiring',
  templateUrl: './wiring.html',
  host: { class: 'wiring-page' },
})
export class Wiring {
  constructor() {
    runEngine(startWiring);
  }
}
