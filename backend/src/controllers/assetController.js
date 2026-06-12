const assetService = require("../services/assetService");
const auditLogService = require("../services/auditLogService");

exports.getAssets = async (req, res, next) => {
    try {
        const { page, limit, search, status, type, sortBy, sortOrder } = req.query;
        const result = await assetService.getAllAssets({
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            search,
            status,
            type,
            sortBy,
            sortOrder
        });
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

exports.getAssetById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const asset = await assetService.getAssetById(parseInt(id));
        res.status(200).json(asset);
    } catch (error) {
        next(error);
    }
};

exports.createAsset = async (req, res, next) => {
    try {
        const asset = await assetService.createAsset(req.body);

        await auditLogService.logAction({
            user_id: req.user ? req.user.id : null,
            action: "ASSET_CREATE",
            details: `Created asset: ${asset.name} (${asset.serial_number})`,
            ip_address: req.ip
        });

        res.status(201).json({
            message: "Asset Created",
            asset
        });
    } catch (error) {
        next(error);
    }
};

exports.updateAsset = async (req, res, next) => {
    try {
        const { id } = req.params;
        const asset = await assetService.updateAsset(parseInt(id), req.body);

        await auditLogService.logAction({
            user_id: req.user ? req.user.id : null,
            action: "ASSET_UPDATE",
            details: `Updated asset ID: ${id} (${asset.name})`,
            ip_address: req.ip
        });

        res.status(200).json({
            message: "Asset Updated",
            asset
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteAsset = async (req, res, next) => {
    try {
        const { id } = req.params;
        const response = await assetService.deleteAsset(parseInt(id));

        await auditLogService.logAction({
            user_id: req.user ? req.user.id : null,
            action: "ASSET_DELETE",
            details: `Deleted asset ID: ${id}`,
            ip_address: req.ip
        });

        res.status(200).json(response);
    } catch (error) {
        next(error);
    }
};

exports.allocateAsset = async (req, res, next) => {
    try {
        const { assetId, employeeId } = req.body;
        if (!assetId || !employeeId) {
            const error = new Error("assetId and employeeId are required");
            error.statusCode = 400;
            return next(error);
        }

        const asset = await assetService.allocateAsset(parseInt(assetId), parseInt(employeeId));

        await auditLogService.logAction({
            user_id: req.user ? req.user.id : null,
            action: "ASSET_ALLOCATE",
            details: `Allocated asset ID: ${assetId} to employee ID: ${employeeId}`,
            ip_address: req.ip
        });

        res.status(200).json({
            message: "Asset allocated successfully",
            asset
        });
    } catch (error) {
        next(error);
    }
};

exports.deallocateAsset = async (req, res, next) => {
    try {
        const { assetId } = req.body;
        if (!assetId) {
            const error = new Error("assetId is required");
            error.statusCode = 400;
            return next(error);
        }

        const asset = await assetService.deallocateAsset(parseInt(assetId));

        await auditLogService.logAction({
            user_id: req.user ? req.user.id : null,
            action: "ASSET_DEALLOCATE",
            details: `Deallocated asset ID: ${assetId}`,
            ip_address: req.ip
        });

        res.status(200).json({
            message: "Asset deallocated successfully",
            asset
        });
    } catch (error) {
        next(error);
    }
};
