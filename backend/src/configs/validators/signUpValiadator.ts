import Joi from 'joi';

type SignUpBody = {
  username: string;
  email: string;
  password: string;
};

const signUpValidator = (body: SignUpBody) => {
    const schema = Joi.object({
  username: Joi.string().min(3).max(30).required(),
  email: Joi.string().email().required().lowercase(),
  password: Joi.string().min(8).max(30).required(),
});

return  schema.validate(body);
}

export default signUpValidator;