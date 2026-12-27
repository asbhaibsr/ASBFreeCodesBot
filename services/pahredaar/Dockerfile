# Copyright by - @asbhaibsr — 🛡 Pahredaar (watchdog) · Koyeb: Builder = Dockerfile, Dockerfile location = services/pahredaar/Dockerfile
FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
WORKDIR /app
COPY services/pahredaar/app.py ./app.py
EXPOSE 8000
CMD ["python", "app.py"]
