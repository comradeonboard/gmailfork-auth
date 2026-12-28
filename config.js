// Google OAuth configuration.
// Create a Web application OAuth client ID in Google Cloud Console and paste it here.
// Authorized JavaScript origins must include your local and GitHub Pages origins.
window.AUTH_CONFIG = {
  clientId: "319449661886-pb3njmfc92c3ipkjm4c71sh9d6uq65pr.apps.googleusercontent.com",

  // Base identity scopes: lets us display the signed-in account's email.
  baseScopes: [
    "openid",
    "email",
    "profile"
  ],

  // Add only the scopes your app actually needs.
  // gmail.readonly lets the page call Gmail API (enabled on this Cloud project)
  // to read the UNREAD label count. Sensitive scopes require Google OAuth
  // verification before use with accounts outside your Test users list.
  extraScopes: [
    "https://www.googleapis.com/auth/gmail.readonly"
  ]
};
