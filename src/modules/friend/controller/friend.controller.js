import userModel from "../../../../DB/models/User.model.js";
import friendModel from "../../../../DB/models/Friend.model.js";

// إرسال طلب صداقة
export const sendFriendRequest = async (req, res) => {
  const { receiverId } = req.params;
  const senderId = req.user._id.toString();

  if (senderId === receiverId)
    return res.status(400).json({ message: "لا يمكن إرسال طلب لنفسك" });

  const existingRequest = await friendModel.findOne({
    $or: [
      { requester: senderId, recipient: receiverId },
      { requester: receiverId, recipient: senderId },
    ],
  });

  if (existingRequest)
    return res.status(400).json({ message: "الطلب موجود مسبقًا" });

  const friendRequest = await friendModel.create({
    requester: senderId,
    recipient: receiverId,
  });

  return res
    .status(201)
    .json({ message: "تم إرسال طلب الصداقة", friendRequest });
};

// الرد على طلب صداقة
export const respondToFriendRequest = async (req, res) => {
  const { requestId } = req.params;
  const { action } = req.body;

  const request = await friendModel.findById(requestId);
  if (!request || request.recipient.toString() !== req.user._id.toString())
    return res
      .status(404)
      .json({ message: "طلب الصداقة غير موجود أو غير مصرح لك" });

  if (action === "accept") {
    request.status = "accepted";
    await request.save();
    return res.json({ message: "تم قبول الطلب" });
  } else if (action === "reject") {
    request.status = "rejected";
    await request.save();
    return res.json({ message: "تم رفض الطلب" });
  } else {
    return res.status(400).json({ message: "الإجراء غير صحيح" });
  }
};

export const getFriends = async (req, res) => {
  const userId = req.user._id.toString();

  const friends = await friendModel
    .find({
      status: "accepted",
      $or: [{ requester: userId }, { recipient: userId }],
    })
    .populate("requester recipient", "name email profilePic randomId");

  const friendList = friends.map((f) => {
    const friend =
      f.requester._id.toString() === userId ? f.recipient : f.requester;

    return {
      _id: friend._id,             // ObjectId
      randomId: friend.randomId,   // الرقم العشوائي
      name: friend.name,
      email: friend.email,
      profilePic: friend.profilePic,
    };
  });

  return res.json({ friends: friendList });
};

//all incoming requests
export const getIncomingRequests = async (req, res) => {
  const requests = await friendModel
    .find({ recipient: req.user._id, status: "pending" })
    .populate("requester", "name email profilePic randomId");

  const formattedRequests = requests.map((r) => ({
    requestId: r._id,
    sender: {
      _id: r.requester._id,
      randomId: r.requester.randomId,
      name: r.requester.name,
      email: r.requester.email,
      profilePic: r.requester.profilePic,
    },
  }));

  return res.json({ requests: formattedRequests });
};


// حذف صديق
export const deleteFriend = async (req, res) => {
  const userId = req.user._id.toString();
  const friendId = req.params.friendId;

  const deleted = await friendModel.findOneAndDelete({
    status: "accepted",
    $or: [
      { requester: userId, recipient: friendId },
      { requester: friendId, recipient: userId },
    ],
  });

  if (!deleted)
    return res.status(404).json({ message: "الصديق غير موجود" });

  return res.json({ message: "تم حذف الصديق" });
};
