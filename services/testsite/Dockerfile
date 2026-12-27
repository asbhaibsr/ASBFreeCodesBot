# Copyright by - @asbhaibsr — 🧪 Test site · Koyeb: branch "test", Builder = Dockerfile, Dockerfile location = services/testsite/Dockerfile
FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
WORKDIR /app
COPY static ./static
COPY services/testsite/server.py services/testsite/demo.json ./
EXPOSE 8000
CMD ["python", "server.py"]
