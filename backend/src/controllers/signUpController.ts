import logger from '../configs/logger.ts';
import type { Request, Response } from 'express';
import signUpValidator from '../configs/validators/signUpValiadator.ts';
import {users} from '../lib/database/schema.ts';
import  db  from '../lib/database/index.ts';
import {or, eq} from 'drizzle-orm';
import argon2 from 'argon2';

export const signUpController = async (req: Request, res: Response ) => {
    try{
        logger.info(`Received sign-up request with body`);
        const {error, value} = signUpValidator(req.body);
        if (error) {
            logger.error(`Validation error: ${error.details[0].message}`);
            return res.status(400).json({ message: error.details[0].message });
        }

        const { username, email, password } = value;

        const isUserExists = await db.select().from(users).where(or(eq(users.email, email), eq(users.username, username)));
        if (isUserExists) {
            logger.error(`User already exists with email: ${email} or username: ${username}`);
            return res.status(409).json({ message: 'User already exists' });
        }


        const hashedPassword = await argon2.hash(password);



    }catch(err){
        logger.error(`Error in signUpController: ${err}`);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}