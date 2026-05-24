import express from 'express'
import 'dotenv/config'
import cors from 'cors'
import authRouter from './routes/authRoutes.js'
import categoryRouter from './routes/categoryRoutes.js'
import productRouter from './routes/productRoutes.js' 
import addressRouter from './routes/addressRoutes.js'
import tagRouter from './routes/tagRoutes.js'
import errorsHandler from './middleware/errorsHandler.js';
import cartRouter from './routes/cartRoutes.js'
import favouriteRouter from './routes/favouriteRoutes.js'
import orderRouter from './routes/orderRoutes.js'

const PORT = process.env.PORT || 3000;

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/products', productRouter);
app.use('/api/addresses', addressRouter);
app.use('/api/tags', tagRouter); 
app.use('/api/cart', cartRouter);
app.use('/api/favourites/', favouriteRouter)
app.use('/api/orders', orderRouter);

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