const express = require("express");
const assetController = require("../controllers/assetController");
const authMiddleware = require("../middleware/authMiddleware");
const { 
    validateAssetCreate, 
    validateAssetUpdate, 
    validateAssetAllocate, 
    validateAssetDeallocate 
} = require("../validators/assetValidator");

const router = express.Router();

router.use(authMiddleware);

router.get("/", assetController.getAssets);
router.get("/:id", assetController.getAssetById);
router.post("/", validateAssetCreate, assetController.createAsset);
router.put("/:id", validateAssetUpdate, assetController.updateAsset);
router.delete("/:id", assetController.deleteAsset);

router.post("/allocate", validateAssetAllocate, assetController.allocateAsset);
router.post("/deallocate", validateAssetDeallocate, assetController.deallocateAsset);

module.exports = router;
