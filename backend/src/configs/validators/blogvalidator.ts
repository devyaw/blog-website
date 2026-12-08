import Joi from 'joi'



const blogSchema = (body: { title: string; content: string }) => {
    const schema = Joi.object({
        title: Joi.string().required(),
        content: Joi.string().required(),
    })
    return schema.validate(body, { abortEarly: false
    })
}

export default blogSchema