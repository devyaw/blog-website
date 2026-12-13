import db from '../lib/database/index.ts'
import {blogs,users} from '../lib/database/schema.ts'
import blgSchema from '../configs/validators/blogvalidator.ts'
import logger from '../configs/logger.ts'
import type { Request, Response } from 'express'
import { desc, eq } from 'drizzle-orm'
import { deleteFromCloudinary, uploadToCloudinary } from '../configs/cloudinaryConfig.ts'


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

        await req.redisClient.del('all_blogs');

        logger.info('Blog created successfully')
        res.status(201).json({message: 'Blog created successfully', blog: newBlog[0]})


    }catch(err){
        logger.error('Error creating blog:', err)
        res.status(500).json({ error: 'Internal server error' })
    }    
}


export const getAllBlogs = async (req: Request, res: Response) => {
    try{
        logger.info('Fetching all blogs')
        const cacheKey = 'all_blogs';

        const cachedBlogs = await req.redisClient.get(cacheKey);
        if(cachedBlogs){
            logger.info('Returning cached blogs');
            return res.status(200).json({blogs: JSON.parse(cachedBlogs)});
        }

        const allBlogs = await db.select().from(blogs).orderBy(desc(blogs.createdAt))

        await req.redisClient.set(cacheKey, JSON.stringify(allBlogs), 'EX', 3600); 

        res.status(200).json({blogs: allBlogs})
    }catch(err){
        logger.error('Error fetching blogs:', err)
        res.status(500).json({ error: 'Internal server error' })
    }
}

export const getBlogById = async (req: Request, res: Response) => {
    try{
        logger.info('Fetching blog by ID')
        const blogId = String(req.params.id)

        const blog = await db.select().from(blogs).where(eq(blogs.id, blogId))

        if(blog.length === 0){
            logger.error('Blog not found')
            return res.status(404).json({error: 'Blog not found'})
        }

        res.status(200).json({blog: blog[0]})
    }catch(err){
        logger.error('Error fetching blog by ID:', err)
        res.status(500).json({ error: 'Internal server error' })
    }
}

export const updateBlog = async (req: Request, res: Response) => {
    try{
        logger.info('Updating blog')
        const blogId = String(req.params.id)
      
        const {title, content} = req.body

        const existingBlog = await db.select().from(blogs).where(eq(blogs.id, blogId))

        if(existingBlog.length === 0){
            logger.error('Blog not found')
            return res.status(404).json({error: 'Blog not found'})
        }
        
        let public_id: string | undefined;
        let secure_url: string | undefined;

       if (req.file) {
        const result = await uploadToCloudinary(req.file.path);
         public_id = result.public_id;
         secure_url = result.secure_url;     
       }
          
        const updatedBlod:any = {}

        if(title) updatedBlod.title = title
        if(content) updatedBlod.content = content
        if(public_id) updatedBlod.imageId = public_id
        if(secure_url) updatedBlod.imageUrl = secure_url

        await db.update(blogs).set(updatedBlod).where(eq(blogs.id, blogId)).returning()

      
     
        await req.redisClient.del('all_blogs');

        logger.info('Blog updated successfully')
        res.status(200).json({message: 'Blog updated successfully', blog: updatedBlod})
    }catch(err){
        logger.error('Error updating blog:', err)
        res.status(500).json({ error: 'Internal server error' })
    }
}

export const deleteBlog = async (req: Request, res: Response) => {
    try{
        logger.info('Deleting blog')
        const blogId = String(req.params.id)

        const existingBlog = await db.select().from(blogs).where(eq(blogs.id, blogId))

        if(existingBlog.length === 0){
            logger.error('Blog not found')
            return res.status(404).json({error: 'Blog not found'})
        }

        await db.delete(blogs).where(eq(blogs.id, blogId))

        if(existingBlog[0].imageId){
            await deleteFromCloudinary(existingBlog[0].imageId)
        }

        await req.redisClient.del('all_blogs');

        logger.info('Blog deleted successfully')
        res.status(200).json({message: 'Blog deleted successfully'})
    }catch(err){
        logger.error('Error deleting blog:', err)
        res.status(500).json({ error: 'Internal server error' })
    }
}


