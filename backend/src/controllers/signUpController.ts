import logger from '../configs/logger.ts';
import type { Request, Response } from 'express';
import signUpValidator from '../configs/validators/signUpValiadator.ts';
import {users} from '../lib/database/schema.ts';
import  db  from '../lib/database/index.ts';
import {or, eq} from 'drizzle-orm';
import argon2 from 'argon2';
import {randomInt} from 'crypto';
import transporter from '../helpers/nodemailer.ts';

export const signUpController = async (req: Request, res: Response ) => {
    try{
        logger.info(`Received sign-up request with body`);
        const {error, value} = signUpValidator(req.body);
        if (error) {
            logger.error(`Validation error: ${error.details[0].message}`);
            return res.status(400).json({ message: error.details[0].message });
        }

        const { username, email, password } = value;

        const [isUserExists] = await db.select().from(users).where(eq(users.email, email));
        if (isUserExists) {
            logger.error(`User already exists with email: ${email}`);
            return res.status(409).json({ message: 'User already exists' });
        }

        const code = randomInt(0, 100000).toString().padStart(5, "0")

        const hashedPassword = await argon2.hash(password);

         await transporter.sendMail({
            from: process.env.MAIL_FROM,
            to: email,
            subject: "Your verification code",
            text: `Your verification code is ${code}. It expires in 10 minutes.`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 400px; margin: auto; padding: 24px;">
                    <h2>Verify your email</h2>
                    <p>Use the code below to continue. It expires in 10 minutes.</p>
                    <p style="font-size: 32px; font-weight: bold; letter-spacing: 8px;">${code}</p>
                    <p style="color: #666; font-size: 13px;">If you didn't request this, ignore this email.</p>
                </div>
                `,
            });

            const newUser = {
                username,
                email,
                password: hashedPassword,
                code
            }

            const keyCache = `signUp:${email}`;

            await req.redisClient.set(keyCache, JSON.stringify(newUser), 'EX', 600);

            res.status(200).json({ message: 'Verification code sent to email awaiting verification' });


    }catch(err){
        logger.error(`Error in signUpController: ${err}`);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

export const verifyEmailController = async (req: Request, res: Response) => {
    try {
        const { email, code } = req.body;

        const keyCache = `signUp:${email}`;
        const cachedUser = await req.redisClient.get(keyCache);

        if (!cachedUser) {
            return res.status(400).json({ message: 'Verification code expired or invalid' });
        }

        const userData = JSON.parse(cachedUser);

        if (userData.code !== code) {
            return res.status(400).json({ message: 'Invalid verification code' });
        }

        
        await db.insert(users).values({
            username: userData.username,
            email: userData.email,
            password: userData.password,
        });

       
        await req.redisClient.del(keyCache);

        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
        logger.error(`Error in verifyEmailController: ${err}`);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};