import { Router } from "express";
import { eventController } from "./events.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";

const router = Router();

// /api/v1/users/
router.post("/", auth("organizer"), eventController.createEvent);

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);
router.patch("/:id", auth("organizer"), eventController.updateEvent);
router.delete("/:id", auth("organizer"), eventController.deleteEvent);

/*router.get(
  "/",
  auth(USER_ROLE.admin, USER_ROLE.agent),
  eventController.getAllUsers,
);
router.get(
  "/:id",
  auth(USER_ROLE.admin, USER_ROLE.agent, USER_ROLE.user),
  eventController.getSingleUser,
);
router.put(
  "/:id",
  auth(USER_ROLE.admin, USER_ROLE.user),
  eventController.updateUser,
);
router.delete("/:id", eventController.deleteUser);*/

export const eventRoute = router;
