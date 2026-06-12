const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadsRoot = path.join(__dirname, "../uploads");

// Ensure folder structure exists
const folders = ["employees", "documents", "certificates", "assets"];
folders.forEach(f => {
    const dir = path.join(uploadsRoot, f);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Configure Storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let type = req.params.type || req.body.type || "documents";
        if (!folders.includes(type)) {
            type = "documents";
        }
        cb(null, path.join(uploadsRoot, type));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
    }
});

// File validations: type, size, extension
const fileFilter = (req, file, cb) => {
    // Allowed extensions
    const allowedExtensions = [".jpg", ".jpeg", ".png", ".pdf", ".doc", ".docx", ".xls", ".xlsx"];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (!allowedExtensions.includes(ext)) {
        return cb(new Error(`Invalid file extension ${ext}. Allowed: JPG, PNG, PDF, DOC, DOCX, XLS`), false);
    }

    // Allowed mime types
    const allowedMimeTypes = [
        "image/jpeg",
        "image/png",
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
        return cb(new Error(`Invalid mime type ${file.mimetype}`), false);
    }

    cb(null, true);
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

module.exports = upload;
