const Joi = require("joi");

const employeeCreateSchema = Joi.object({
    employee_code: Joi.string().max(50).optional(),
    first_name: Joi.string().min(1).max(100).required().messages({
        "string.empty": "First name is required"
    }),
    last_name: Joi.string().min(1).max(100).required().messages({
        "string.empty": "Last name is required"
    }),
    email: Joi.string().email().required().messages({
        "string.empty": "Email is required",
        "string.email": "Invalid email address format"
    }),
    phone: Joi.string().pattern(/^\+?[0-9\s\-()]{7,20}$/).allow("").optional().messages({
        "string.pattern.base": "Invalid phone number format"
    }),
    gender: Joi.string().valid("Male", "Female", "Other").optional(),
    joining_date: Joi.date().iso().required().messages({
        "any.required": "Joining date is required",
        "date.format": "Joining date must be a valid ISO date format"
    }),
    designation: Joi.string().max(100).allow("").optional(),
    salary: Joi.number().positive().allow(0).optional().messages({
        "number.positive": "Salary must be a positive number"
    }),
    department_id: Joi.number().integer().positive().required().messages({
        "any.required": "Department ID is required"
    }),
    status: Joi.string().valid("Active", "Inactive").default("Active"),
    skills: Joi.array().items(Joi.number().integer().positive()).optional()
});

const employeeUpdateSchema = Joi.object({
    first_name: Joi.string().min(1).max(100).optional(),
    last_name: Joi.string().min(1).max(100).optional(),
    email: Joi.string().email().optional(),
    phone: Joi.string().pattern(/^\+?[0-9\s\-()]{7,20}$/).allow("").optional().messages({
        "string.pattern.base": "Invalid phone number format"
    }),
    gender: Joi.string().valid("Male", "Female", "Other").optional(),
    designation: Joi.string().max(100).allow("").optional(),
    salary: Joi.number().positive().allow(0).optional(),
    department_id: Joi.number().integer().positive().optional(),
    status: Joi.string().valid("Active", "Inactive").optional(),
    skills: Joi.array().items(Joi.number().integer().positive()).optional()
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
    validateEmployeeCreate: validateRequest(employeeCreateSchema),
    validateEmployeeUpdate: validateRequest(employeeUpdateSchema)
};
