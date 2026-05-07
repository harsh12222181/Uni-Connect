const { supabase } = require('../lib/supabase');
const { formatUserForFrontend } = require('../utils/userFormatter');

// ─── Utility: Emit via Socket ──────────────────────────────────────────────────
const emitEvent = (req, receiverId, eventName, payload) => {
  const io = req.app.get('io');
  if (io) io.to(receiverId).emit(eventName, payload);
};

// POST /api/connections/request
const sendRequest = async (req, res) => {
  try {
    const { receiverId, message } = req.body;
    const senderId = req.user.id;

    if (!receiverId || receiverId === senderId) {
      return res.status(400).json({ message: "Can't connect with yourself" });
    }

    // Check if user exists
    const { data: receiver } = await supabase.from('users').select('id').eq('id', receiverId).single();
    if (!receiver) return res.status(404).json({ message: 'User not found' });

    // Check existing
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

    // We no longer need to manually append to User connections array because we can just query the connections table.

    res.json({ message: 'Connection accepted', connection: updated });
  } catch (err) {
    res.status(500).json({ message: 'Accept failed' });
  }
};

// PUT /api/connections/:id/reject
const rejectRequest = async (req, res) => {
  try {
    const { id } = req.params;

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

// PUT /api/connections/:id/circle
const updateCircle = async (req, res) => {
  try {
    const { id } = req.params;
    const { circleType } = req.body;

    if (!['circle', 'close_circle'].includes(circleType)) {
      return res.status(400).json({ message: 'Invalid circle type' });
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

// GET /api/connections
const getMyConnections = async (req, res) => {
  try {
    const page  = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const from  = (page - 1) * limit;
    const to    = from + limit - 1;

    const { data: connections, count, error } = await supabase
      .from('connections')
      .select('*, sender:user_id(id, name, avatar, role, branch, skills), receiver:connected_user_id(id, name, avatar, role, branch, skills)', { count: 'exact' })
      .or(`user_id.eq.${req.user.id},connected_user_id.eq.${req.user.id}`)
      .eq('status', 'accepted')
      .range(from, to);

    if (error) throw error;

    // Format output to match old Mongoose populate
    const formatted = connections.map(c => ({
      _id: c.id, // For frontend compatibility
      ...c,
      sender: c.sender ? formatUserForFrontend(c.sender) : null,
      receiver: c.receiver ? formatUserForFrontend(c.receiver) : null
    }));

    res.json({ connections: formatted, total: count, page, pages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch connections' });
  }
};

// GET /api/connections/pending
const getPendingRequests = async (req, res) => {
  try {
    const { data: pending, error } = await supabase
      .from('connections')
      .select('*, sender:user_id(id, name, avatar, role, branch, year, skills)')
      .eq('connected_user_id', req.user.id)
      .eq('status', 'pending');

    if (error) throw error;

    const formatted = pending.map(p => ({
      _id: p.id,
      ...p,
      sender: p.sender ? formatUserForFrontend(p.sender) : null
    }));

    res.json({ pending: formatted });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  sendRequest,
  acceptRequest,
  rejectRequest,
  updateCircle,
  getMyConnections,
  getPendingRequests,
};
