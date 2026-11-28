import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { EnergyFlow } from './energy-flow/energy-flow';
import { MonitorChart } from './monitor-chart/monitor-chart';

@Component({
  selector: 'app-hero',
  imports: [EnergyFlow, MonitorChart, RouterLink],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
  host: { class: 'et-dark' },
})
export class Hero {}
