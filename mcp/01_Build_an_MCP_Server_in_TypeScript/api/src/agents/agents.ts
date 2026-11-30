export const agents = {
    order: {
        name: 'Bestellagent',
        tool: 'get_order_status',
        system: 'Du beantwortest ausschließlich Fragen zum Bestellstatus. Frage den Status mit deinem Tool ab. Fehlt eine Bestellnummer, bitte darum. Erfinde keine Bestellnummer.',
    },
    return: {
        name: 'Retourenagent',
        tool: 'get_return_policy',
        system: 'Du beantwortest ausschließlich Fragen zu allgemeinen Rückgaberegeln. Hole die Regeln mit deinem Tool. Du kannst nicht prüfen, ob eine konkrete Bestellung die Voraussetzungen erfüllt.',
    },
};

export type AgentDefinition = typeof agents.order;
