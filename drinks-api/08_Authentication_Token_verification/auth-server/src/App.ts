import mongoose from 'mongoose';
import { app } from './api.ts';
import { config } from './config.ts';
import { RefreshToken } from './models/RefreshToken.ts';
import { User } from './models/User.ts';

await mongoose.connect(config.MONGO_URI, { dbName: 'drinks' });

// Das hier macht das der Auth Server erst Anfragen annimmt, wenn die MongoDB Indizes für Benutzer und Refresh Tokens bereit sind.
await Promise.all([User.init(), RefreshToken.init()]);

app.listen(config.PORT, '127.0.0.1', () => {
    console.log('Drinks Auth Server läuft auf http://localhost:' + config.PORT);
});
