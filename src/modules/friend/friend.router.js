import Router from "express";
import * as friendController from "./controller/friend.controller.js";
import { headersSchema } from "./controller/friend.validation.js";
import { isValid } from "../../middlewares/validation.middleware.js";
import { auth } from "../../middlewares/auth.middleware.js";

const router = Router();

router.post(
  "/send/:receiverId",
  isValid(headersSchema, true),
  auth(["user"]),
  friendController.sendFriendRequest
);

router.post(
  "/respond/:requestId",
  isValid(headersSchema, true),
  auth(["user"]),
  friendController.respondToFriendRequest
);

router.get(
  "/friendsList",
  isValid(headersSchema, true),
  auth(["user"]),
  friendController.getFriends
);

router.get(
  "/incomingRequests",
  isValid(headersSchema, true),
  auth(["user"]),
  friendController.getIncomingRequests
);

router.delete(
  "/delete/:friendId",
  isValid(headersSchema, true),
  auth(["user"]),
  friendController.deleteFriend
);

export default router;
