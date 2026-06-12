const Joi = require("joi");

const assetCreateSchema = Joi.object({
    name: Joi.string().min(1).max(200).required().messages({
        "string.empty": "Asset name is required"
    }),
    type: Joi.string().min(1).max(100).required().messages({
        "string.empty": "Asset type is required"
    }),
    serial_number: Joi.string().min(1).max(100).required().messages({
        "string.empty": "Serial number is required"
    }),
    purchase_date: Joi.date().iso().required().messages({
        "any.required": "Purchase date is required"
    }),
    value: Joi.number().positive().required().messages({
        "any.required": "Value is required",
        "number.positive": "Value must be positive"
    }),
    status: Joi.string().valid("Available", "Assigned", "Under Maintenance").default("Available"),
    assigned_to_id: Joi.number().integer().positive().allow(null).optional()
});

const assetUpdateSchema = Joi.object({
    name: Joi.string().min(1).max(200).optional(),
    type: Joi.string().min(1).max(100).optional(),
    serial_number: Joi.string().min(1).max(100).optional(),
    purchase_date: Joi.date().iso().optional(),
    value: Joi.number().positive().optional(),
    status: Joi.string().valid("Available", "Assigned", "Under Maintenance").optional(),
    assigned_to_id: Joi.number().integer().positive().allow(null).optional()
});

const assetAllocateSchema = Joi.object({
    assetId: Joi.number().integer().positive().required().messages({
        "any.required": "assetId is required"
    }),
    employeeId: Joi.number().integer().positive().required().messages({
        "any.required": "employeeId is required"
    })
});

const assetDeallocateSchema = Joi.object({
    assetId: Joi.number().integer().positive().required().messages({
        "any.required": "assetId is required"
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
    validateAssetCreate: validateRequest(assetCreateSchema),
    validateAssetUpdate: validateRequest(assetUpdateSchema),
    validateAssetAllocate: validateRequest(assetAllocateSchema),
    validateAssetDeallocate: validateRequest(assetDeallocateSchema)
};
