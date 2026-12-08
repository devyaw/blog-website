import db from '../lib/database/index.ts'
import {blogs,users} from '../lib/database/schema.ts'
import blgSchema from '../configs/validators/blogvalidator.ts'
import logger from '../configs/logger.ts'
import type { Request, Response } from 'express'
import { eq } from 'drizzle-orm'
import { uploadToCloudinary } from '../configs/cloudinaryConfig.ts'


export const createBlog = async (req: Request, res: Response) => {
    try{
        logger.info('Creating a new blog with data')
        const {value, error} = blgSchema(req.body)
        if(error){
            logger.error('Validation error:', error.details)
            return res.status(400).json({error: error.details.map((detail) => detail.message)})
        }
        const {title, content} = value
       
        const author = req.userInfo?.username

        const authorInfo  = await db.select().from(users).where(eq(users.username, author))

        const authorId = Number(authorInfo[0]?.id)

        if(!authorId){
            logger.error('Author not found')
            return res.status(404).json({error: 'Author not found'})
        }

        if(!req.file){
            logger.error('No image file provided')
            return res.status(400).json({error: 'No image file provided'})
        }

        const {public_id, secure_url} = await uploadToCloudinary(req.file.path)

        const newBlog = await db.insert(blogs).values({
            title,
            content,
            imageId: public_id,
            imageUrl: secure_url,
            authorId
        }).returning()

        logger.info('Blog created successfully')
        res.status(201).json({message: 'Blog created successfully', blog: newBlog[0]})


    }catch(err){
        logger.error('Error creating blog:', err)
        res.status(500).json({ error: 'Internal server error' })
    }    
}



