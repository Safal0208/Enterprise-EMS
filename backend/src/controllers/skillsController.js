const skillsRepository = require("../repositories/skillsRepository");
const auditLogService = require("../services/auditLogService");

exports.getSkills = async (req, res, next) => {
    try {
        const result = await skillsRepository.findAll();
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

exports.createSkill = async (req, res, next) => {
    try {
        const { employee_id, skill_name, proficiency, certification } = req.body;
        const skill = await skillsRepository.create({
            employee_id: parseInt(employee_id),
            skill_name,
            proficiency,
            certification
        });

        // Audit log
        await auditLogService.logAction({
            user_id: req.user ? req.user.id : null,
            action: "EMPLOYEE_SKILL_ADD",
            details: `Logged skill '${skill_name}' for employee ID ${employee_id}`,
            ip_address: req.ip
        });

        res.status(201).json({
            message: "Skill Logged Successfully",
            skill
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteSkill = async (req, res, next) => {
    try {
        const { id } = req.params;
        const parts = id.split("-");
        if (parts.length !== 2) {
            const error = new Error("Invalid skill composite identifier");
            error.statusCode = 400;
            throw error;
        }

        const employee_id = parseInt(parts[0]);
        const skill_id = parseInt(parts[1]);

        const deleted = await skillsRepository.delete(employee_id, skill_id);

        if (deleted) {
            await auditLogService.logAction({
                user_id: req.user ? req.user.id : null,
                action: "EMPLOYEE_SKILL_REMOVE",
                details: `Removed skill ID ${skill_id} from employee ID ${employee_id}`,
                ip_address: req.ip
            });
        }

        res.status(200).json({
            success: deleted,
            message: deleted ? "Skill entry removed" : "Skill entry not found"
        });
    } catch (error) {
        next(error);
    }
};
