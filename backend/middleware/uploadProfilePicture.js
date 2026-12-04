const multer = require("multer")

const uploadProfilePicture = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 2 * 1024 * 1024,
        files: 1,
        fields: 0
    }
}).single("profilePicture")

module.exports = uploadProfilePicture