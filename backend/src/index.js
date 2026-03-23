const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();
const PORT = process.env.PORT || 3000;

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (request, response) => { 
    response.status(200);
    response.json('Hello World!');
});

app.listen(PORT, (e) => {
    if (!e)
        console.log('Server started at '+PORT);
    else
        console.log('An error has occured!', e);
}); 