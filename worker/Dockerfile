# ---- builder stage ----
FROM python:3.12-slim AS builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

# ---- runtime stage ----
FROM python:3.12-slim AS runtime
WORKDIR /app

RUN addgroup --system appgroup \
    && adduser --system --home /home/appuser --ingroup appgroup appuser \
    && mkdir -p /home/appuser \
    && chown appuser:appgroup /home/appuser

COPY --from=builder /root/.local /home/appuser/.local
COPY operations.py worker.py ./
RUN chown -R appuser:appgroup /home/appuser/.local

ENV HOME=/home/appuser \
    PATH=/home/appuser/.local/bin:$PATH \
    PYTHONUNBUFFERED=1

USER appuser

CMD ["python", "worker.py"]
