const Joi = require("joi");

const notificationCreateSchema = Joi.object({
    employee_id: Joi.number().integer().positive().allow(null).optional(),
    title: Joi.string().min(1).max(255).required().messages({
        "string.empty": "Notification title is required"
    }),
    message: Joi.string().min(1).required().messages({
        "string.empty": "Notification message is required"
    }),
    type: Joi.string().valid("leave", "asset", "system").required().messages({
        "string.empty": "Notification type is required"
    })
});

const validateRequest = (schema) => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
        if (error) {
            const validationError = new Error(error.details.map(d => d.message).join(", "));
            validationError.statusCode = 422;
            return next(validationError);
        }
        req.body = value;
        next();
    };
};

module.exports = {
    validateNotificationCreate: validateRequest(notificationCreateSchema)
};
