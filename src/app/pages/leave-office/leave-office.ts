import { Component } from '@angular/core';
import { runEngine } from '../../engine/run-engine';
import { startLeave } from '../../engine/leave-office.js';

@Component({
  selector: 'app-leave-office',
  templateUrl: './leave-office.html',
  host: { class: 'leave-office-page' },
})
export class LeaveOffice {
  constructor() {
    runEngine(startLeave);
  }
}
