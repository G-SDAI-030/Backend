export const orders = [
    { orderId: 'ORD-1001', product: 'Tastatur', status: 'versendet' },
    { orderId: 'ORD-1002', product: 'Kopfhörer', status: 'zugestellt' },
];

export const returnPolicy = {
    days: 30,
    periodStarts: 'ab Lieferung',
    condition: 'Die Ware muss ungeöffnet sein.',
    steps: [
        'Die Rückgabe beim Support mit der Bestellnummer ankündigen.',
        'Die Bestätigung und die Versandhinweise abwarten.',
        'Die Ware nach den erhaltenen Hinweisen zurücksenden.',
    ],
};
