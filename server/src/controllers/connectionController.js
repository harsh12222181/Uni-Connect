const { supabase } = require('../lib/supabase');
const {
  getGuestUser,
  createGuestConnection,
  findGuestConnection,
  findGuestConnectionBetween,
  getGuestConnectionsForUser,
  updateGuestConnection,
  deleteGuestConnection,
} = require('../utils/guestManager');

// ─── Utility: Emit via Socket ──────────────────────────────────────────────────
const emitEvent = (req, receiverId, eventName, payload) => {
  const io = req.app.get('io');
  if (io && receiverId) {
    // Emit to both user:id and id rooms
    io.to(`user:${receiverId}`).to(receiverId).emit(eventName, {
      ...payload,
      targetUserId: receiverId,
      receiverId: receiverId,
    });
  }
};

// POST /api/connections/request
const sendRequest = async (req, res) => {
  try {
    const { receiverId, message } = req.body;
    const senderId = req.user.id;

    if (!receiverId || receiverId === senderId) {
      return res.status(400).json({ message: "Can't connect with yourself" });
    }

    const isGuestSender = req.user.isGuest;
    const guestReceiver = getGuestUser(receiverId);

    // If either side is a guest, handle via in-memory guest manager
    if (isGuestSender || guestReceiver) {
      let receiverObj = guestReceiver;
      if (!receiverObj) {
        const { data: dbUser } = await supabase.from('users').select('*').eq('id', receiverId).single();
        if (!dbUser) return res.status(404).json({ message: 'User not found' });
        receiverObj = dbUser;
      }

      const existingGuestConn = findGuestConnectionBetween(senderId, receiverId);
      if (existingGuestConn) {
        return res.status(409).json({
          message: existingGuestConn.status === 'pending'
            ? 'A connection request is already pending between you two'
            : 'You are already connected',
          status: existingGuestConn.status,
          connectionId: existingGuestConn.id,
        });
      }

      const connection = createGuestConnection(senderId, receiverId, message ? String(message).slice(0, 500) : '', 'circle');

      emitEvent(req, receiverId, 'connection-request', {
        from: req.user.name,
        connectionId: connection.id,
        senderId: senderId,
        receiverId: receiverId,
        sender: {
          id: senderId,
          _id: senderId,
          name: req.user.name,
          avatar: req.user.avatar,
          role: req.user.role,
          branch: req.user.branch,
        }
      });

      return res.status(201).json({ message: 'Connection request sent', connection });
    }

    // Check if user exists in DB
    const { data: receiver } = await supabase.from('users').select('id').eq('id', receiverId).single();
    if (!receiver) return res.status(404).json({ message: 'User not found' });

    // Check existing in DB
    const { data: existing } = await supabase
      .from('connections')
      .select('*')
      .or(`and(user_id.eq.${senderId},connected_user_id.eq.${receiverId}),and(user_id.eq.${receiverId},connected_user_id.eq.${senderId})`);

    if (existing && existing.length > 0) {
      const conn = existing[0];
      return res.status(409).json({
        message: conn.status === 'pending'
          ? 'A connection request is already pending between you two'
          : 'You are already connected',
        status: conn.status,
        connectionId: conn.id,
      });
    }

    const { data: connection, error } = await supabase
      .from('connections')
      .insert({
        user_id: senderId,
        connected_user_id: receiverId,
        message: message ? String(message).slice(0, 500) : '',
        status: 'pending',
        circle_type: 'circle'
      })
      .select()
      .single();

    if (error) throw error;

    emitEvent(req, receiverId, 'connection-request', {
      from: req.user.name,
      connectionId: connection.id,
      senderId: senderId,
      receiverId: receiverId,
      sender: {
        id: senderId,
        _id: senderId,
        name: req.user.name,
        avatar: req.user.avatar,
        role: req.user.role,
        branch: req.user.branch,
      }
    });

    res.status(201).json({ message: 'Connection request sent', connection });
  } catch (err) {
    res.status(500).json({ message: 'Request failed' });
  }
};

// PUT /api/connections/:id/accept
const acceptRequest = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check in guest connections first
    const guestConn = findGuestConnection(id);
    if (guestConn) {
      if (guestConn.connected_user_id !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      if (guestConn.status !== 'pending') {
        return res.status(400).json({ message: `Connection is already ${guestConn.status}` });
      }
      const updated = updateGuestConnection(id, { status: 'accepted' });

      // Notify the sender that request was accepted
      emitEvent(req, guestConn.user_id, 'connection-accepted', {
        from: req.user.name,
        connectionId: updated.id,
        accepterId: req.user.id,
      });
      // Also notify the receiver (current user) so all tabs refresh
      emitEvent(req, req.user.id, 'connection-accepted', {
        from: req.user.name,
        connectionId: updated.id,
        accepterId: req.user.id,
      });

      return res.json({ message: 'Connection accepted', connection: updated });
    }

    const { data: connection, error: getErr } = await supabase
      .from('connections')
      .select('*')
      .eq('id', id)
      .single();

    if (getErr || !connection) return res.status(404).json({ message: 'Not found' });

    if (connection.connected_user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (connection.status !== 'pending') {
      return res.status(400).json({ message: `Connection is already ${connection.status}` });
    }

    const { data: updated, error: updateErr } = await supabase
      .from('connections')
      .update({ status: 'accepted' })
      .eq('id', id)
      .select()
      .single();

    if (updateErr) throw updateErr;

    // Notify sender
    emitEvent(req, connection.user_id, 'connection-accepted', {
      from: req.user.name,
      connectionId: updated.id,
      accepterId: req.user.id,
    });
    // Notify receiver
    emitEvent(req, req.user.id, 'connection-accepted', {
      from: req.user.name,
      connectionId: updated.id,
      accepterId: req.user.id,
    });

    res.json({ message: 'Connection accepted', connection: updated });
  } catch (err) {
    res.status(500).json({ message: 'Accept failed' });
  }
};

// PUT /api/connections/:id/reject
const rejectRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const guestConn = findGuestConnection(id);
    if (guestConn) {
      if (guestConn.connected_user_id !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      updateGuestConnection(id, { status: 'rejected' });
      return res.json({ message: 'Connection rejected' });
    }

    const { data: connection, error: getErr } = await supabase
      .from('connections')
      .select('*')
      .eq('id', id)
      .single();

    if (getErr || !connection) return res.status(404).json({ message: 'Not found' });

    if (connection.connected_user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { error: updateErr } = await supabase
      .from('connections')
      .update({ status: 'rejected' })
      .eq('id', id);

    if (updateErr) throw updateErr;

    res.json({ message: 'Connection rejected' });
  } catch (err) {
    res.status(500).json({ message: 'Reject failed' });
  }
};

// DELETE /api/connections/:id/cancel  (cancel a request YOU sent)
const cancelRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const guestConn = findGuestConnection(id);
    if (guestConn) {
      if (guestConn.user_id !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized — you did not send this request' });
      }
      if (guestConn.status !== 'pending') {
        return res.status(400).json({ message: 'Can only cancel pending requests' });
      }
      deleteGuestConnection(id);
      return res.json({ message: 'Request cancelled' });
    }

    const { data: connection, error: getErr } = await supabase
      .from('connections')
      .select('*')
      .eq('id', id)
      .single();

    if (getErr || !connection) return res.status(404).json({ message: 'Not found' });

    if (connection.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized — you did not send this request' });
    }

    if (connection.status !== 'pending') {
      return res.status(400).json({ message: 'Can only cancel pending requests' });
    }

    const { error: delErr } = await supabase
      .from('connections')
      .delete()
      .eq('id', id);

    if (delErr) throw delErr;

    res.json({ message: 'Request cancelled' });
  } catch (err) {
    res.status(500).json({ message: 'Cancel failed' });
  }
};

// PUT /api/connections/:id/circle
const updateCircle = async (req, res) => {
  try {
    const { id } = req.params;
    const { circleType } = req.body;

    if (!['circle', 'close_circle'].includes(circleType)) {
      return res.status(400).json({ message: 'Invalid circle type' });
    }

    const guestConn = findGuestConnection(id);
    if (guestConn) {
      if (guestConn.user_id !== req.user.id && guestConn.connected_user_id !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      const updated = updateGuestConnection(id, { circle_type: circleType });
      return res.json({ message: 'Circle type updated', connection: updated });
    }

    const { data: connection, error: getErr } = await supabase
      .from('connections')
      .select('*')
      .eq('id', id)
      .single();

    if (getErr || !connection) return res.status(404).json({ message: 'Not found' });

    if (connection.user_id !== req.user.id && connection.connected_user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { data: updated, error: updateErr } = await supabase
      .from('connections')
      .update({ circle_type: circleType })
      .eq('id', id)
      .select()
      .single();

    if (updateErr) throw updateErr;

    res.json({ message: 'Circle type updated', connection: updated });
  } catch (err) {
    res.status(500).json({ message: 'Update failed' });
  }
};

const resolveUserSummary = async (userId) => {
  const guest = getGuestUser(userId);
  if (guest) return { ...guest, _id: guest.id };
  const { data } = await supabase.from('users').select('id, name, avatar, role, branch, year, skills').eq('id', userId).single();
  if (data) return { ...data, _id: data.id };
  return null;
};

// GET /api/connections
const getMyConnections = async (req, res) => {
  try {
    const page  = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const from  = (page - 1) * limit;
    const to    = from + limit - 1;

    let dbFormatted = [];
    let count = 0;

    if (!req.user.isGuest) {
      const { data: connections, count: dbCount, error } = await supabase
        .from('connections')
        .select('*, sender:user_id(id, name, avatar, role, branch, skills), receiver:connected_user_id(id, name, avatar, role, branch, skills)', { count: 'exact' })
        .or(`user_id.eq.${req.user.id},connected_user_id.eq.${req.user.id}`)
        .eq('status', 'accepted')
        .range(from, to);

      if (error) throw error;
      count = dbCount || 0;
      dbFormatted = (connections || []).map(c => ({
        _id: c.id,
        ...c,
        sender: c.sender ? { ...c.sender, _id: c.sender.id } : null,
        receiver: c.receiver ? { ...c.receiver, _id: c.receiver.id } : null
      }));
    }

    // Merge in-memory guest accepted connections
    const guestConns = getGuestConnectionsForUser(req.user.id).filter(c => c.status === 'accepted');
    const guestFormatted = await Promise.all(guestConns.map(async (c) => {
      const sender = await resolveUserSummary(c.user_id);
      const receiver = await resolveUserSummary(c.connected_user_id);
      return {
        _id: c.id,
        ...c,
        sender,
        receiver,
      };
    }));

    const allConns = [...guestFormatted, ...dbFormatted];
    const total = count + guestConns.length;

    res.json({ connections: allConns, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch connections' });
  }
};

// GET /api/connections/pending  (requests received by current user)
const getPendingRequests = async (req, res) => {
  try {
    let dbFormatted = [];
    if (!req.user.isGuest) {
      const { data: pending, error } = await supabase
        .from('connections')
        .select('*, sender:user_id(id, name, avatar, role, branch, year, skills)')
        .eq('connected_user_id', req.user.id)
        .eq('status', 'pending');

      if (error) throw error;
      dbFormatted = (pending || []).map(p => ({
        _id: p.id,
        ...p,
        sender: p.sender ? { ...p.sender, _id: p.sender.id } : null
      }));
    }

    const guestPending = getGuestConnectionsForUser(req.user.id).filter(
      c => c.connected_user_id === req.user.id && c.status === 'pending'
    );
    const guestFormatted = await Promise.all(guestPending.map(async (p) => {
      const sender = await resolveUserSummary(p.user_id);
      return {
        _id: p.id,
        ...p,
        sender,
      };
    }));

    res.json({ pending: [...guestFormatted, ...dbFormatted] });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/connections/sent  (requests current user sent, still pending)
const getSentRequests = async (req, res) => {
  try {
    let dbFormatted = [];
    if (!req.user.isGuest) {
      const { data: sent, error } = await supabase
        .from('connections')
        .select('*, receiver:connected_user_id(id, name, avatar, role, branch, year, skills)')
        .eq('user_id', req.user.id)
        .eq('status', 'pending');

      if (error) throw error;
      dbFormatted = (sent || []).map(s => ({
        _id: s.id,
        ...s,
        receiver: s.receiver ? { ...s.receiver, _id: s.receiver.id } : null
      }));
    }

    const guestSent = getGuestConnectionsForUser(req.user.id).filter(
      c => c.user_id === req.user.id && c.status === 'pending'
    );
    const guestFormatted = await Promise.all(guestSent.map(async (s) => {
      const receiver = await resolveUserSummary(s.connected_user_id);
      return {
        _id: s.id,
        ...s,
        receiver,
      };
    }));

    res.json({ sent: [...guestFormatted, ...dbFormatted] });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  sendRequest,
  acceptRequest,
  rejectRequest,
  cancelRequest,
  updateCircle,
  getMyConnections,
  getPendingRequests,
  getSentRequests,
};
