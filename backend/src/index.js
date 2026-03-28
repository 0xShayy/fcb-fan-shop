import express from 'express'
import 'dotenv/config'
import cors from 'cors'
import authRouter from './routes/authRoutes.js'
import errorsHandler from './middleware/errorsHandler.js';

const PORT = process.env.PORT || 3000;

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);

app.get('/', (request, response) => { 
    response.status(200);
    response.json('Hello World!');
});

app.use(errorsHandler);

app.listen(PORT, (e) => {
    if (!e)
        console.log('Server started at '+PORT);
    else
        console.log('An error has occured!', e);
}); 