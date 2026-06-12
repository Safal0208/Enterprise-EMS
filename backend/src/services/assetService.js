const assetRepository = require("../repositories/assetRepository");
const employeeRepository = require("../repositories/employeeRepository");
const notificationRepository = require("../repositories/notificationRepository");
const emailService = require("./emailService");

class AssetService {
    async getAllAssets(filters) {
        return await assetRepository.findAll(filters);
    }

    async getAssetById(id) {
        const asset = await assetRepository.findById(id);
        if (!asset) {
            const error = new Error("Asset not found");
            error.statusCode = 404;
            throw error;
        }
        return asset;
    }

    async createAsset(data) {
        return await assetRepository.create(data);
    }

    async updateAsset(id, data) {
        const asset = await assetRepository.update(id, data);
        if (!asset) {
            const error = new Error("Asset not found");
            error.statusCode = 404;
            throw error;
        }
        return asset;
    }

    async deleteAsset(id) {
        const deleted = await assetRepository.delete(id);
        if (!deleted) {
            const error = new Error("Asset not found");
            error.statusCode = 404;
            throw error;
        }
        return { message: "Asset Deleted" };
    }

    async allocateAsset(assetId, employeeId) {
        const employee = await employeeRepository.findById(employeeId);
        if (!employee) {
            const error = new Error("Employee not found");
            error.statusCode = 404;
            throw error;
        }

        const asset = await assetRepository.findById(assetId);
        if (!asset) {
            const error = new Error("Asset not found");
            error.statusCode = 404;
            throw error;
        }

        if (asset.status === "Assigned") {
            const error = new Error("Asset is already assigned");
            error.statusCode = 400;
            throw error;
        }

        const updatedAsset = await assetRepository.allocate(assetId, employeeId);

        // Create notification
        try {
            await notificationRepository.create({
                employee_id: employeeId,
                title: "Asset Allocated",
                message: `${asset.name} has been assigned to ${employee.first_name} ${employee.last_name}.`,
                type: "asset"
            });
        } catch (notifErr) {
            console.error("Failed to create allocation notification:", notifErr.message);
        }

        // Send Email
        try {
            await emailService.sendAssetAssignmentEmail(
                employee.email,
                `${employee.first_name} ${employee.last_name}`,
                asset.name,
                asset.serial_number
            );
        } catch (emailErr) {
            console.error("Failed to send asset assignment email:", emailErr.message);
        }

        return {
            ...updatedAsset,
            assigned_to: `${employee.first_name} ${employee.last_name}`
        };
    }

    async deallocateAsset(assetId) {
        const asset = await assetRepository.findById(assetId);
        if (!asset) {
            const error = new Error("Asset not found");
            error.statusCode = 404;
            throw error;
        }

        if (asset.status !== "Assigned" || !asset.assigned_to_id) {
            const error = new Error("Asset is not allocated to anyone");
            error.statusCode = 400;
            throw error;
        }

        const employeeId = asset.assigned_to_id;
        const employee = await employeeRepository.findById(employeeId);

        const updatedAsset = await assetRepository.deallocate(assetId);

        // Create notification
        try {
            await notificationRepository.create({
                employee_id: employeeId,
                title: "Asset Deallocated",
                message: `${asset.name} has been deallocated from ${employee ? `${employee.first_name} ${employee.last_name}` : 'your profile'}.`,
                type: "asset"
            });
        } catch (notifErr) {
            console.error("Failed to create deallocation notification:", notifErr.message);
        }

        return updatedAsset;
    }
}

module.exports = new AssetService();
