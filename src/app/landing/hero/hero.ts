import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-hero',
  imports: [RouterLink],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
  host: { class: 'et-dark et-blueprint' },
})
export class Hero {
  /** The background pulse is one path drawn several times: a still guide, then the moving light. */
  protected readonly pulseLayers = ['guide', 'tail', 'body', 'head'];
}
