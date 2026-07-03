const { redisClient } = require('../config/redis');

const QUEUE_NAME = process.env.TASK_QUEUE_NAME || 'ai_tasks_queue';

async function enqueueTask(taskId) {
  await redisClient.lPush(QUEUE_NAME, taskId.toString());
}

module.exports = { enqueueTask, QUEUE_NAME };
