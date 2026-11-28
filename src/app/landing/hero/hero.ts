import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { EnergyFlow } from './energy-flow/energy-flow';

@Component({
  selector: 'app-hero',
  imports: [EnergyFlow, RouterLink],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
  host: { class: 'et-dark' },
})
export class Hero {}
