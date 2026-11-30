import { z } from 'zod';

export const orderStatusInput = z.strictObject({
    orderId: z.string().regex(/^ORD-[0-9]{4}$/).describe('Bestellnummer wie ORD-1042'),
});
