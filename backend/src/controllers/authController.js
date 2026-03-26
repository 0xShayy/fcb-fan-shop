import {register as registerService} from '../services/authService.js'

async function register(request, response) {
    const {email, password, name} = request.body;

    if (!email||!password||!name)
    {
        response.status(200).json({message: 'Invalid params'});
    }
    try {
        const id = await registerService({email, password, name});

        response.status(201).json({message: 'Registered successfully!', userId : id});
    }
    catch (e)
    {
        response.status(500).json({message: e.message});
    }
}

export {register}