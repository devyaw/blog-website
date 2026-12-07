import jwt from 'jsonwebtoken';
import 'dotenv/config';


const generateToken = async (user : {username: string}) => {
    const payload =   jwt.sign({
        username: user.username,
    },String(process.env.JWT_SECRET), { expiresIn: '1h' });

    return payload;
}

export default generateToken;