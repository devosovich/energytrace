export interface FinanceModel {
  readonly id: string;
  readonly name: string;
  readonly tag: string;
  readonly rows: readonly { readonly key: string; readonly value: string }[];
}

export const FINANCE_MODELS: readonly FinanceModel[] = [
  {
    id: 'own',
    name: 'Власні кошти',
    tag: 'Найнижча повна вартість',
    rows: [
      { key: 'Стартовий внесок', value: '100% вартості' },
      { key: 'Власність станції', value: 'Ваша з першого дня' },
      { key: 'Окупність', value: '[N] міс — за вашим профілем' },
      { key: 'Підходить, якщо', value: 'Є вільні кошти і горизонт планування' },
    ],
  },
  {
    id: 'loan',
    name: 'Кредит за держпрограмою',
    tag: 'Пільгова ставка',
    rows: [
      { key: 'Стартовий внесок', value: 'Від [N]%' },
      { key: 'Власність станції', value: 'Ваша, у заставі до погашення' },
      { key: 'Строк', value: 'До [N] років' },
      { key: 'Ми робимо', value: 'Фінмодель і пакет документів для банку' },
    ],
  },
  {
    id: 'savings',
    name: 'Оплата з економії',
    tag: 'Без стартових витрат',
    rows: [
      { key: 'Стартовий внесок', value: '0 грн' },
      { key: 'Власність станції', value: 'Переходить вам після [N] років' },
      { key: 'Платіж', value: 'Частка від виміряної економії' },
      { key: 'Підходить, якщо', value: 'Не можна виводити кошти з обороту' },
    ],
  },
];

/** The model selected when the page opens, as in the design. */
export const DEFAULT_MODEL = 2;
