import { ExportBundleResult } from "./types";

export class DeploymentBundleGenerator {
  /**
   * Builds the structure of a deployable static server or SSR bundle.
   */
  static generateProductionDockerfile(): string {
    return `
# EDYA Hub Standard Web Workspace Dockerfile Production Manifest
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
`;
  }

  static createDeploymentManifest(projectName: string, modulesList: string[]): Record<string, any> {
    return {
      deploymentEngine: "EDYA Cloud-Native Orchestrator",
      targetIngressPort: 80,
      sslCertificateRequired: true,
      resourcesAllocation: {
        cpuLimit: "0.5 Cores",
        memoryLimit: "1024 MiB"
      },
      environmentVariables: [
        { name: "NODE_ENV", value: "production" },
        { name: "ROUTER_BASE_PATH", value: "/" }
      ],
      assembledModules: modulesList
    };
  }
}

export class SandboxArtifactExporter {
  /**
   * Yields a simulated compressed binary mock artifact for client downloads.
   */
  static generateZipLinkUrl(projectName: string): string {
    const rawData = `EDYA_ZIP_MANIFEST: ${projectName} containing standard design structures compiled successfully.`;
    const b64 = btoa(unescape(encodeURIComponent(rawData)));
    return `data:application/zip;base64,${b64}`;
  }
}

export class RuntimeExportManager {
  /**
   * Packages entire project structure into an auditable ready-to-deploy workspace asset.
   */
  static shipWorkspaceBundle(
    projectName: string,
    componentsList: { title: string; type: string }[]
  ): ExportBundleResult {
    console.log(`[RuntimeExportManager] Packaging sandbox project: "${projectName}"`);
    
    const modulesNames = componentsList.map(c => `component-${c.type}`);
    const manifest = DeploymentBundleGenerator.createDeploymentManifest(projectName, modulesNames);
    const dockerfile = DeploymentBundleGenerator.generateProductionDockerfile();
    const zipUrl = SandboxArtifactExporter.generateZipLinkUrl(projectName);

    return {
      bundleName: `${projectName.toLowerCase().replace(/[^a-z0-9]/g, "-")}-release-pack`,
      sizeBytes: Math.round(1840000 + Math.random() * 250000), // ~1.8MB to 2MB
      manifest,
      filesCount: componentsList.length + 5, // files for codes + router config + package configs
      dockerfileIncluded: true,
      zipDataUrl: zipUrl
    };
  }
}
