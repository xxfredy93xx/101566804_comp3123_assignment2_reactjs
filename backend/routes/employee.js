
const express = require("express")
const auth = require("../middleware/auth")
const employeeController = require("../controllers/employeeController")
const uploadProfilePicture = require("../middleware/uploadProfilePicture")

const routes = express.Router()

routes.use(auth)

routes.get("/employees", employeeController.getAllEmployees)

routes.post("/employees", employeeController.addEmployee)

routes.put("/employees/:eid", employeeController.updateEmployee)

routes.delete("/employees", employeeController.deleteEmployee)


routes.get("/employees/search", employeeController.searchEmployees)
routes.get("/employees/:eid", employeeController.getEmployeeById)

routes.put(
    "/employees/:eid/profile-picture",
    uploadProfilePicture,
    employeeController.saveProfilePicture
)

routes.get(
    "/employees/:eid/profile-picture",
    employeeController.getProfilePicture
)

module.exports = routes
