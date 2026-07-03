const mongoose = require('mongoose');

const OPERATIONS = ['UPPERCASE', 'LOWERCASE', 'REVERSE_STRING', 'WORD_COUNT'];
const STATUSES = ['PENDING', 'RUNNING', 'SUCCESS', 'FAILED'];

const taskSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    inputText: { type: String, required: true },
    operationType: { type: String, enum: OPERATIONS, required: true },
    status: { type: String, enum: STATUSES, default: 'PENDING', index: true },
    result: { type: String, default: null },
    logs: [{ type: String }],
    startedAt: { type: Date, default: null },
    finishedAt: { type: Date, default: null },
    errorMessage: { type: String, default: null },
  },
  { timestamps: true }
);

// Supports "list my tasks, most recent first" and status dashboards efficiently.
taskSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Task', taskSchema);
module.exports.OPERATIONS = OPERATIONS;
module.exports.STATUSES = STATUSES;
