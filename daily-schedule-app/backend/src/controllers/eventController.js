const Event = require('../models/Event');
const memoryStore = require('../config/memoryStore');

exports.getEvents = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    let query = { user: req.user._id || req.user.id };
    
    let events;
    if (process.env.USE_MEMORY_STORE === 'true') {
      events = await memoryStore.findEvents(query);
    } else {
      events = await Event.find(query).sort({ startDate: 1 });
    }

    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (error) {
    next(error);
  }
};

exports.getEvent = async (req, res, next) => {
  try {
    let event;
    if (process.env.USE_MEMORY_STORE === 'true') {
      event = await memoryStore.findEventById(req.params.id);
    } else {
      event = await Event.findById(req.params.id);
    }

    if (!event) {
      return res.status(404).json({ success: false, error: 'Event not found' });
    }

    res.status(200).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

exports.createEvent = async (req, res, next) => {
  try {
    req.body.user = req.user._id || req.user.id;
    let event;
    if (process.env.USE_MEMORY_STORE === 'true') {
      event = await memoryStore.createEvent(req.body);
    } else {
      event = await Event.create(req.body);
    }
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

exports.updateEvent = async (req, res, next) => {
  try {
    let event;
    if (process.env.USE_MEMORY_STORE === 'true') {
      event = await memoryStore.findEventById(req.params.id);
    } else {
      event = await Event.findById(req.params.id);
    }

    if (!event) {
      return res.status(404).json({ success: false, error: 'Event not found' });
    }

    const userId = req.user._id || req.user.id;
    if (event.user.toString() !== userId) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    if (process.env.USE_MEMORY_STORE === 'true') {
      event = await memoryStore.updateEvent(req.params.id, req.body);
    } else {
      event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    }

    res.status(200).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

exports.deleteEvent = async (req, res, next) => {
  try {
    let event;
    if (process.env.USE_MEMORY_STORE === 'true') {
      event = await memoryStore.findEventById(req.params.id);
    } else {
      event = await Event.findById(req.params.id);
    }

    if (!event) {
      return res.status(404).json({ success: false, error: 'Event not found' });
    }

    const userId = req.user._id || req.user.id;
    if (event.user.toString() !== userId) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    if (process.env.USE_MEMORY_STORE === 'true') {
      await memoryStore.deleteEvent(req.params.id);
    } else {
      await event.deleteOne();
    }

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

exports.respondToEvent = async (req, res, next) => {
  try {
    const { status } = req.body;
    res.status(200).json({ success: true, message: 'Response recorded', data: { status } });
  } catch (error) {
    next(error);
  }
};
