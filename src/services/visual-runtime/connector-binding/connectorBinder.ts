/**
 * INTEGRATION CONNECTOR BINDING CONTROLLER
 * Explicit connector nodes that attach to buttons or visual workspace blocks,
 * enabling real system integrations securely proxied through sandboxed paths.
 */

export interface ConnectorEndpoint {
  id: string;
  name: string;
  provider: 'Salesforce' | 'Stripe' | 'Twilio' | 'External_Calendar' | 'HubSpot' | 'Internal_Proxy';
  status: 'online' | 'offline' | 'unauthorized';
  apiUri: string;
  authenticationMode: 'OAuth_Client' | 'Secret_Key' | 'Sandbox_Simulation';
}

export class ConnectorBinder {
  /**
   * Returns a list of real system connector configurations available for integration mapping
   */
  static getRegisteredConnectors(): ConnectorEndpoint[] {
    return [
      {
        id: "conn-crm-salesforce",
        name: "Salesforce CRM Lead Pipeline Connector",
        provider: "Salesforce",
        status: "online",
        apiUri: "https://api.salesforce.com/v1/sobjects/Lead",
        authenticationMode: "OAuth_Client"
      },
      {
        id: "conn-pay-stripe",
        name: "Stripe Fast Terminal Payments Checkout",
        provider: "Stripe",
        status: "online",
        apiUri: "https://api.stripe.com/v1/charges",
        authenticationMode: "Secret_Key"
      },
      {
        id: "conn-sms-twilio",
        name: "Twilio Workflows Notification Messenger",
        provider: "Twilio",
        status: "offline", // Requires API secret override in settings
        apiUri: "https://api.twilio.com/2010-04-01/Accounts",
        authenticationMode: "Secret_Key"
      },
      {
        id: "conn-cal-gcal",
        name: "External Calendar Core Inward Scheduler",
        provider: "External_Calendar",
        status: "online",
        apiUri: "https://api.external-cal.com/calendar/v3/calendars",
        authenticationMode: "OAuth_Client"
      },
      {
        id: "conn-hub-crm",
        name: "HubSpot High-Density Account Bridge",
        provider: "HubSpot",
        status: "online",
        apiUri: "https://api.hubapi.com/crm/v3/objects/contacts",
        authenticationMode: "OAuth_Client"
      }
    ];
  }
}
