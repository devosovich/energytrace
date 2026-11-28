import { Component } from '@angular/core';

interface Case {
  readonly title: string;
  /** Placeholder caption until the real site photo exists. */
  readonly photo: string;
  readonly photoColor: string;
  readonly metrics: readonly { readonly name: string; readonly value: string }[];
}

@Component({
  selector: 'app-cases',
  templateUrl: './cases.html',
  styleUrl: './cases.css',
})
export class Cases {
  protected readonly cases: readonly Case[] = [
    {
      title: 'Елеватор: СЕС [N] кВт',
      photo: '[Фото об’єкта: елеватор]',
      photoColor: '#e3e9e4',
      metrics: [
        { name: 'Генерація/рік', value: '[N] МВт·год' },
        { name: 'Окупність', value: '[N] міс' },
        { name: 'Запуск', value: '[N] днів' },
      ],
    },
    {
      title: 'Холодильник: СЕС + УЗЕ',
      photo: '[Фото об’єкта: холодильний склад]',
      photoColor: '#dfe6ea',
      metrics: [
        { name: 'Ємність УЗЕ', value: '[N] кВт·год' },
        { name: 'Год без мережі', value: '[N]' },
        { name: 'Втрачених партій', value: '[N]' },
      ],
    },
    {
      title: 'Завод: УЗЕ для піку',
      photo: '[Фото об’єкта: цех заводу]',
      photoColor: '#e7e5de',
      metrics: [
        { name: 'Зрізано піку', value: '[N] кВт' },
        { name: 'Економія/міс', value: '[N] грн' },
        { name: 'Окупність', value: '[N] міс' },
      ],
    },
  ];

  protected readonly segments = [
    'агрохолдинги',
    'елеватори',
    'холодильні склади',
    'харчова переробка',
    'заводи',
    'логістика',
  ];
}
