import logging
import os
import signal
import sys
from datetime import datetime, timezone

import redis
from bson import ObjectId
from dotenv import load_dotenv
from pymongo import MongoClient

from operations import UnsupportedOperationError, run_operation

load_dotenv()

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger("worker")

MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017/ai_task_platform")
REDIS_URL = os.getenv("REDIS_URL", "redis://redis:6379")
QUEUE_NAME = os.getenv("TASK_QUEUE_NAME", "ai_tasks_queue")
POLL_TIMEOUT = int(os.getenv("WORKER_POLL_TIMEOUT_SECONDS", "5"))

running = True


def handle_shutdown(signum, frame):
    global running
    log.info("Shutdown signal received, finishing current task then exiting")
    running = False


signal.signal(signal.SIGTERM, handle_shutdown)
signal.signal(signal.SIGINT, handle_shutdown)


def now():
    return datetime.now(timezone.utc)


def process_task(tasks_collection, task_id: str):
    task = tasks_collection.find_one({"_id": ObjectId(task_id)})
    if task is None:
        log.warning("Task %s not found, skipping", task_id)
        return

    tasks_collection.update_one(
        {"_id": task["_id"]},
        {
            "$set": {"status": "RUNNING", "startedAt": now()},
            "$push": {"logs": f"Worker picked up task at {now().isoformat()}"},
        },
    )

    try:
        result = run_operation(task["operationType"], task["inputText"])
        tasks_collection.update_one(
            {"_id": task["_id"]},
            {
                "$set": {
                    "status": "SUCCESS",
                    "result": result,
                    "finishedAt": now(),
                },
                "$push": {"logs": f"Task completed successfully at {now().isoformat()}"},
            },
        )
        log.info("Task %s completed", task_id)
    except (UnsupportedOperationError, Exception) as exc:  # noqa: BLE001
        tasks_collection.update_one(
            {"_id": task["_id"]},
            {
                "$set": {
                    "status": "FAILED",
                    "errorMessage": str(exc),
                    "finishedAt": now(),
                },
                "$push": {"logs": f"Task failed at {now().isoformat()}: {exc}"},
            },
        )
        log.error("Task %s failed: %s", task_id, exc)


def main():
    mongo_client = MongoClient(MONGO_URI)
    db = mongo_client.get_default_database()
    tasks_collection = db["tasks"]

    redis_client = redis.from_url(REDIS_URL, decode_responses=True)

    log.info("Worker started, listening on queue '%s'", QUEUE_NAME)

    while running:
        item = redis_client.brpop(QUEUE_NAME, timeout=POLL_TIMEOUT)
        if item is None:
            continue
        _, task_id = item
        try:
            process_task(tasks_collection, task_id)
        except Exception:  # noqa: BLE001
            log.exception("Unhandled error processing task %s", task_id)

    log.info("Worker stopped")
    sys.exit(0)


if __name__ == "__main__":
    main()
