/**
 * CONNECTOR FAILURE SIMULATION SUITE
 * Traces exact API failure, timeout, and authentication error codes
 * to feed into self-healing recovery triggers.
 */

export interface FailureCondition {
  errorCode: string;
  httpStatus: number;
  message: string;
  potentialCause: string;
  recoveryGuidance: string;
}

export class ConnectorFailer {
  /**
   * Retrieves specific target API diagnostic parameters based on mock incident triggers.
   */
  static getFailurePayload(
    connector: string,
    failureType: 'timeout' | 'auth_expired' | 'rate_limited' | 'permission_error'
  ): FailureCondition {
    const errorMaps: Record<string, Record<string, FailureCondition>> = {
      default: {
        timeout: {
          errorCode: "SYS_TIMED_OUT_ERR",
          httpStatus: 504,
          message: "The remote server transaction thread exceeded the allocated 15,000ms bounds.",
          potentialCause: "Remote service is facing latency or database lock issues.",
          recoveryGuidance: "Integrate a 3x retry scheme with exponential delay back-offs."
        },
        auth_expired: {
          errorCode: "SYS_TOKEN_INVALID_ERR",
          httpStatus: 401,
          message: "OAuth credential ticket has expired or was manually revoked in settings.",
          potentialCause: "Bearer token signature expired; access consent is stale.",
          recoveryGuidance: "Trigger automatic Refresh Token request server-side before retry."
        },
        rate_limited: {
          errorCode: "SYS_API_BURST_LIMIT",
          httpStatus: 429,
          message: "Exceeded active endpoint rate limit caps (Max 60 requests/min).",
          potentialCause: "Burst execution telemetry triggered rate guardrails.",
          recoveryGuidance: "Throttle requests via a memory delay buffer."
        },
        permission_error: {
          errorCode: "SYS_FORBIDDEN_SCOPE",
          httpStatus: 403,
          message: "Active credential list lacks read/write workspace permission scopes.",
          potentialCause: "External Calendar API requested write access but scopes only grant read permissions.",
          recoveryGuidance: "Promp user to re-authorise and expand scope consent boundaries."
        }
      }
    };

    return errorMaps.default[failureType];
  }
}
