import fs from "fs";
import path from "path";

export class DeploymentInfrastructure {
  private deploymentDir = path.join(process.cwd(), "dist", "deployments");

  constructor() {
    this.ensureDir();
    this.generateDockerAndK8sPresets();
  }

  private ensureDir() {
    if (!fs.existsSync(this.deploymentDir)) {
      fs.mkdirSync(this.deploymentDir, { recursive: true });
    }
  }

  private generateDockerAndK8sPresets() {
    // 1. Production multi-stage Dockerfile
    const dockerfileContent = `
# Multi-stage automated production Docker build
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/server.cjs"]
`.trim();

    // 2. Production Docker-Compose Configuration
    const composeContent = `
version: '3.8'

services:
  edya-runtime:
    build:
      context: .
      dockerfile: dist/deployments/Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      - POSTGRES_USER=postgres
      - SUPABASE_URL=\${VITE_SUPABASE_URL}
    depends_on:
      - redis
      - postgres

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data

  postgres:
    image: postgres:16-alpine
    environment:
      - POSTGRES_PASSWORD=edya_secure_root_password
      - POSTGRES_DB=edya_production
    ports:
      - "5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data

volumes:
  redis-data:
  postgres-data:
`.trim();

    // 3. Helm or Kubernetes Deployment
    const k8sContent = `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: edya-runtime-deployment
  labels:
    app: edya-runtime
spec:
  replicas: 3
  selector:
    matchLabels:
      app: edya-runtime
  template:
    metadata:
      labels:
        app: edya-runtime
    spec:
      containers:
      - name: edya-runtime
        image: edya/platform-runtime:latest
        ports:
        - containerPort: 3000
        resources:
          limits:
            cpu: "2"
            memory: 4Gi
          requests:
            cpu: "500m"
            memory: 1Gi
        envFrom:
        - secretRef:
            name: edya-secrets
---
apiVersion: v1
kind: Service
metadata:
  name: edya-runtime-service
spec:
  type: LoadBalancer
  ports:
  - port: 80
    targetPort: 3000
  selector:
    app: edya-runtime
`.trim();

    fs.writeFileSync(path.join(this.deploymentDir, "Dockerfile"), dockerfileContent);
    fs.writeFileSync(path.join(this.deploymentDir, "docker-compose.yml"), composeContent);
    fs.writeFileSync(path.join(this.deploymentDir, "k8s-pod-deployment.yaml"), k8sContent);
  }

  public getDeploymentPresetPaths() {
    return {
      dockerfile: path.join(this.deploymentDir, "Dockerfile"),
      compose: path.join(this.deploymentDir, "docker-compose.yml"),
      k8s: path.join(this.deploymentDir, "k8s-pod-deployment.yaml")
    };
  }
}

export const deploymentInfra = new DeploymentInfrastructure();
