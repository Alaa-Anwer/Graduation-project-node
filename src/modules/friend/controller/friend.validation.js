import Joi from "joi";

export const headersSchema = Joi.object({
  authorization: Joi.string().required(),
}).options({ allowUnknown: true });

export const respondSchema = Joi.object({
  action: Joi.string().valid("accept", "reject").required(),
});
