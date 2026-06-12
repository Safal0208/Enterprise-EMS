const Joi = require("joi");

const leaveApplySchema = Joi.object({
    employee_id: Joi.number().integer().positive().required().messages({
        "any.required": "employee_id is required"
    }),
    leave_type: Joi.string().valid("Annual Leave", "Sick Leave", "Casual Leave", "Maternity/Paternity Leave").required().messages({
        "any.required": "leave_type is required"
    }),
    start_date: Joi.date().iso().required().messages({
        "any.required": "start_date is required"
    }),
    end_date: Joi.date().iso().greater(Joi.ref("start_date")).required().messages({
        "any.required": "end_date is required",
        "date.greater": "end_date must be after start_date"
    }),
    days: Joi.number().positive().optional(),
    reason: Joi.string().max(1000).allow("").optional()
});

const leaveStatusUpdateSchema = Joi.object({
    status: Joi.string().valid("Approved", "Rejected", "Pending").required().messages({
        "any.required": "status is required"
    }),
    comments: Joi.string().max(500).allow("").optional()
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
    validateLeaveApply: validateRequest(leaveApplySchema),
    validateLeaveStatusUpdate: validateRequest(leaveStatusUpdateSchema)
};
