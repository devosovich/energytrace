import { Component, ElementRef, computed, signal, viewChildren } from '@angular/core';
import { RouterLink } from '@angular/router';

import { DEFAULT_MODEL, FINANCE_MODELS } from './models';

/** Three financing models as a vertical tab list (WAI-ARIA tabs with automatic activation). */
@Component({
  selector: 'app-finance',
  imports: [RouterLink],
  templateUrl: './finance.html',
  styleUrl: './finance.css',
})
export class Finance {
  protected readonly models = FINANCE_MODELS;
  protected readonly selected = signal(DEFAULT_MODEL);
  protected readonly current = computed(() => this.models[this.selected()]);

  private readonly tabs = viewChildren<ElementRef<HTMLButtonElement>>('tab');

  protected select(index: number): void {
    this.selected.set(index);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const last = this.models.length - 1;
    const index = this.selected();
    let next: number;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        next = index === last ? 0 : index + 1;
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        next = index === 0 ? last : index - 1;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.select(next);
    this.tabs()[next]?.nativeElement.focus();
  }
}
