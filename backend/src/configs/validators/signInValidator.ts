import Joi from "joi";



const signInValidator = (body: {email: string, password: string}) => {
    const schema = Joi.object({
        email: Joi.string().email().required().lowercase(),
        password: Joi.string().min(8).required()
    });

    return schema.validate(body, { abortEarly: false });
}

export default signInValidator;