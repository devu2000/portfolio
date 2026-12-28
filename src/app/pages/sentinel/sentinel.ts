import { Component } from '@angular/core';
import { runEngine } from '../../engine/run-engine';
import { startSentinel } from '../../engine/sentinel.js';

@Component({
  selector: 'app-sentinel',
  templateUrl: './sentinel.html',
  host: { class: 'sentinel-page' },
})
export class Sentinel {
  constructor() {
    runEngine(startSentinel);
  }
}
