const Connection = require('../models/Connection');
const User = require('../models/User');
const mongoose = require('mongoose');

// POST /api/connections/request
const sendRequest = async (req, res) => {
  try {
    const { receiverId, message } = req.body;

    // Guard: can't connect with yourself
    if (!receiverId || receiverId === req.user._id.toString()) {
      return res.status(400).json({ message: "Can't connect with yourself" });
    }

    // Guard: receiverId must be a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(receiverId)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) return res.status(404).json({ message: 'User not found' });

    // Check BOTH directions: sender→receiver AND receiver→sender
    const existing = await Connection.findOne({
      $or: [
        { sender: req.user._id, receiver: receiverId },
        { sender: receiverId, receiver: req.user._id },
      ],
    });

    if (existing) {
      return res.status(409).json({
        message:
          existing.status === 'pending'
            ? 'A connection request is already pending between you two'
            : 'You are already connected',
        status: existing.status,
      });
    }

    const connection = await Connection.create({
      sender:  req.user._id,
      receiver: receiverId,
      message: message ? String(message).slice(0, 500) : '',
    });

    // Emit real-time notification to receiver
    const io = req.app.get('io');
    io.to(receiverId).emit('connection-request', {
      from: req.user.name,
      connectionId: connection._id,
    });

    res.status(201).json({ message: 'Connection request sent', connection });
  } catch (err) {
    res.status(500).json({ message: 'Request failed' });
  }
};

// PUT /api/connections/:id/accept
const acceptRequest = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid connection ID' });
    }

    const connection = await Connection.findById(req.params.id);
    if (!connection) return res.status(404).json({ message: 'Not found' });

    // Only the RECEIVER can accept
    if (connection.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (connection.status !== 'pending') {
      return res.status(400).json({ message: `Connection is already ${connection.status}` });
    }

    connection.status = 'accepted';
    await connection.save();

    // Add each other to connections list (idempotent with $addToSet)
    await Promise.all([
      User.findByIdAndUpdate(connection.sender,   { $addToSet: { connections: connection.receiver } }),
      User.findByIdAndUpdate(connection.receiver, { $addToSet: { connections: connection.sender   } }),
    ]);

    res.json({ message: 'Connection accepted', connection });
  } catch (err) {
    res.status(500).json({ message: 'Accept failed' });
  }
};

// PUT /api/connections/:id/reject
const rejectRequest = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid connection ID' });
    }

    const connection = await Connection.findById(req.params.id);
    if (!connection) return res.status(404).json({ message: 'Not found' });

    // Only the RECEIVER can reject
    if (connection.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    connection.status = 'rejected';
    await connection.save();
    res.json({ message: 'Connection rejected' });
  } catch (err) {
    res.status(500).json({ message: 'Reject failed' });
  }
};

// GET /api/connections — my accepted connections (paginated)
const getMyConnections = async (req, res) => {
  try {
    const page  = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const skip  = (page - 1) * limit;

    const [connections, total] = await Promise.all([
      Connection.find({
        $or: [{ sender: req.user._id }, { receiver: req.user._id }],
        status: 'accepted',
      })
        .populate('sender',   'name avatar role branch skills')
        .populate('receiver', 'name avatar role branch skills')
        .skip(skip)
        .limit(limit),
      Connection.countDocuments({
        $or: [{ sender: req.user._id }, { receiver: req.user._id }],
        status: 'accepted',
      }),
    ]);

    res.json({ connections, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch connections' });
  }
};

// GET /api/connections/pending — incoming requests to me
const getPendingRequests = async (req, res) => {
  try {
    const pending = await Connection.find({
      receiver: req.user._id,
      status:   'pending',
    }).populate('sender', 'name avatar role branch year skills');

    res.json({ pending });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  sendRequest,
  acceptRequest,
  rejectRequest,
  getMyConnections,
  getPendingRequests,
};
