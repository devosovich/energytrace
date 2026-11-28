import { Component } from '@angular/core';

@Component({
  selector: 'app-process',
  templateUrl: './process.html',
  styleUrl: './process.css',
})
export class Process {
  /** The last step is ongoing service: it is drawn with a dashed line and a filled dot. */
  protected readonly steps = [
    { day: 'День 1', title: 'Дзвінок інженера і попередній розрахунок' },
    { day: 'Дні [N]–[N]', title: 'Аудит об’єкта і погодинні дані' },
    { day: 'Дні [N]–[N]', title: 'Проєкт, фінмодель, фінансування' },
    { day: 'Дні [N]–[N]', title: 'Постачання і монтаж' },
    { day: 'День [N]', title: 'Запуск, підключення до ОСР' },
    { day: 'Далі, 24/7', title: 'Моніторинг і сервіс за SLA' },
  ];
}
